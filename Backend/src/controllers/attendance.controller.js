const db = require('../config/db');

// আজকের এটেন্ডেন্স লিস্ট দেখা (উইকেন্ড লজিক সহ)
exports.getDailyAttendance = async (req, res) => {
  try {
    const { date } = req.query; // ?date=2025-12-09
    const targetDate = date || new Date().toISOString().split('T')[0];

    // ১. সেটিংস থেকে উইকেন্ড চেক করা
    const settings = await db('company_settings').first();
    const weekendDays = settings && settings.weekend ? settings.weekend.split(',') : []; // ['Friday', 'Saturday']

    // টার্গেট ডেট-এর বারের নাম বের করা (যেমন: "Friday")
    const dayName = new Date(targetDate).toLocaleDateString('en-US', { weekday: 'long' });
    const isWeekend = weekendDays.includes(dayName);

    // ২. এটেন্ডেন্স ডাটা আনা
    const list = await db('employees')
      .leftJoin('attendances', function() {
        this.on('employees.id', '=', 'attendances.employee_id')
            .andOn('attendances.date', '=', db.raw('?', [targetDate]));
      })
      .select(
        'employees.id as employee_id',
        'employees.employee_id as code',
        'employees.first_name',
        'employees.last_name',
        'employees.designation',
        'attendances.in_time',
        'attendances.out_time',
        'attendances.status',
        'attendances.late_minutes'
      )
      .orderBy('employees.employee_id');

    // ৩. স্ট্যাটাস প্রসেসিং (যদি উইকেন্ড হয় এবং কোনো পাঞ্চ না থাকে, তবে 'Weekend' দেখাও)
    const processedList = list.map(emp => {
        let status = emp.status; // ডাটাবেসে যা আছে (present/late/absent)

        // যদি কোনো স্ট্যাটাস না থাকে (মানে পাঞ্চ করেনি) এবং আজ উইকেন্ড হয়
        if (!status && isWeekend) {
            status = 'weekend';
        } else if (!status) {
            status = 'absent';
        }

        return { ...emp, status };
    });

    res.json({ date: targetDate, list: processedList });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching attendance' });
  }
};

// ম্যানুয়াল পাঞ্চ দেওয়া (ইন বা আউট)
exports.manualPunch = async (req, res) => {
  try {
    const { employee_id, date, time, type } = req.body; // type: 'in' or 'out'
    
    // ১. চেক করি ওই দিনের রেকর্ড আছে কি না
    let attendance = await db('attendances')
      .where({ employee_id, date })
      .first();

    // ২. শিফট রুলস আনা (লেট ক্যালকুলেশনের জন্য)
    const shift = await db('shifts').first(); // ডিফল্ট শিফট
    let status = 'present';
    let late_minutes = 0;

    // ৩. যদি রেকর্ড না থাকে, নতুন বানাও
    if (!attendance) {
      if (type === 'in') {
        // লেট চেকিং
        const shiftStart = new Date(`${date}T${shift.start_time}`);
        const punchTime = new Date(`${date}T${time}`);
        
        // গ্রেস মিনিট যোগ করা
        const lateAfter = new Date(shiftStart.getTime() + shift.grace_minutes * 60000);

        if (punchTime > lateAfter) {
          status = 'late';
          // কত মিনিট লেট
          late_minutes = Math.floor((punchTime - shiftStart) / 60000);
        }

        await db('attendances').insert({
          employee_id,
          date,
          in_time: time,
          status,
          late_minutes
        });
      } else {
        // কেউ যদি আগেই আউট পাঞ্চ দেয় (ভুল করে)
        await db('attendances').insert({
          employee_id,
          date,
          out_time: time,
          status: 'present'
        });
      }
    } else {
      // ৪. রেকর্ড থাকলে আপডেট করো
      const updateData = {};
      if (type === 'in') updateData.in_time = time;
      if (type === 'out') updateData.out_time = time;
      
      await db('attendances').where({ id: attendance.id }).update(updateData);
    }

    res.json({ message: 'Attendance Updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating attendance' });
  }
};

// ৩. নির্দিষ্ট তারিখের এটেন্ডেন্স পুনরায় হিসাব করা (Re-Calculate)
exports.recalculateDaily = async (req, res) => {
  try {
    const { date } = req.body; // YYYY-MM-DD

    console.log(`Recalculating attendance for: ${date}`);

    // ১. শিফট রুলস আনা
    const shift = await db('shifts').first();
    const shiftStart = shift ? shift.start_time : '09:00:00';
    const graceMins = shift ? shift.grace_minutes : 15;

    // ২. ওই দিনের সব এটেন্ডেন্স আনা
    const records = await db('attendances').where({ date });

    let updatedCount = 0;

    for (const record of records) {
        if (!record.in_time) continue;

        const officeStartTime = new Date(`${date}T${shiftStart}`);
        const punchTime = new Date(`${date}T${record.in_time}`);
        const lateLimit = new Date(officeStartTime.getTime() + graceMins * 60000);

        let status = 'present';
        let late_minutes = 0;

        // লেট লজিক চেক
        if (punchTime > lateLimit) {
            status = 'late';
            // লেট কাউন্ট হবে অফিস শুরু থেকে (৯টা থেকে)
            late_minutes = Math.floor((punchTime - officeStartTime) / 60000);
        }

        // ডাটাবেস আপডেট (শুধু যদি স্ট্যাটাস বা লেট মিনিট চেঞ্জ হয়)
        if (record.status !== status || record.late_minutes !== late_minutes) {
            await db('attendances').where({ id: record.id }).update({
                status,
                late_minutes
            });
            updatedCount++;
        }
    }

    res.json({ message: `Recalculation Complete. Updated ${updatedCount} records.` });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error recalculating' });
  }
};