const db = require('../config/db');

// ১. সব ছুটির আবেদন দেখা (Admin List)
exports.getAllLeaves = async (req, res) => {
  try {
    const leaves = await db('leave_applications')
      .join('employees', 'leave_applications.employee_id', 'employees.id')
      .join('leave_types', 'leave_applications.leave_type_id', 'leave_types.id')
      .select(
        'leave_applications.*',
        'employees.first_name',
        'employees.last_name',
        'employees.employee_id as emp_code',
        'leave_types.name as type_name'
      )
      .orderBy('leave_applications.created_at', 'desc');

    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching leaves' });
  }
};

// ২. ছুটির ধরণগুলো আনা (Settings/Dropdown)
exports.getLeaveTypes = async (req, res) => {
  try {
    const types = await db('leave_types');
    res.json(types);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching types' });
  }
};

// ৩. নতুন আবেদন করা (Apply)
exports.applyLeave = async (req, res) => {
  try {
    const { employee_id, leave_type_id, start_date, end_date, reason } = req.body;

    const start = new Date(start_date);
    const end = new Date(end_date);
    const diffTime = Math.abs(end - start);
    const days_count = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    await db('leave_applications').insert({
      employee_id,
      leave_type_id,
      start_date,
      end_date,
      days_count,
      reason,
      status: 'pending'
    });

    res.status(201).json({ message: 'Leave Applied Successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error applying leave' });
  }
};

// ৪. স্ট্যাটাস আপডেট এবং এটেন্ডেন্স সিঙ্ক (Approval Logic)
exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, admin_remark } = req.body; // 'approved' or 'rejected'

    // ১. আবেদনটি আপডেট করা
    await db('leave_applications').where({ id }).update({
      status,
      admin_remark,
      updated_at: new Date()
    });

    // ২. যদি অ্যাপ্রুভ হয়, তবে এটেন্ডেন্স টেবিলে আপডেট করা
    if (status === 'approved') {
        const application = await db('leave_applications').where({ id }).first();
        
        const start = new Date(application.start_date);
        const end = new Date(application.end_date);
        
        // লুপ চালিয়ে প্রতিটি তারিখের জন্য এটেন্ডেন্স আপডেট
        for (let d = start; d <= end; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split('T')[0];
            
            const existing = await db('attendances')
                .where({ employee_id: application.employee_id, date: dateStr })
                .first();

            if (existing) {
                // যদি অলরেডি রেকর্ড থাকে, স্ট্যাটাস 'leave' করে দাও
                await db('attendances').where({ id: existing.id }).update({
                    status: 'leave',
                    // ইন/আউট টাইম নাল করে দিচ্ছি কারণ সে ছুটিতে আছে
                    in_time: null,
                    out_time: null,
                    late_minutes: 0
                });
            } else {
                // নতুন রেকর্ড তৈরি করো
                await db('attendances').insert({
                    employee_id: application.employee_id,
                    date: dateStr,
                    status: 'leave',
                    late_minutes: 0
                });
            }
        }
    }

    res.json({ message: `Leave ${status} successfully & Attendance Updated!` });
  } catch (error) {
    console.error("Update Status Error:", error);
    res.status(500).json({ message: 'Error updating status' });
  }
};

// ৫. এমপ্লয়ি ব্যালেন্স চেক (Year End Reset Logic সহ)
exports.getEmployeeBalance = async (req, res) => {
  try {
    const { id } = req.params; // employee_id
    const currentYear = new Date().getFullYear(); // 2025

    // সব লিভ টাইপ আনা
    const types = await db('leave_types');
    
    // এই বছরের অ্যাপ্রুভড লিভগুলো আনা
    const approvedLeaves = await db('leave_applications')
        .where({ employee_id: id, status: 'approved' })
        .whereRaw('EXTRACT(YEAR FROM start_date) = ?', [currentYear]);

    // ক্যালকুলেশন
    const balanceSheet = types.map(type => {
        // এই টাইপের মোট কত দিন নেওয়া হয়েছে
        const taken = approvedLeaves
            .filter(l => l.leave_type_id === type.id)
            .reduce((sum, l) => sum + l.days_count, 0);

        return {
            type_name: type.name,
            total_allowed: type.max_days_per_year,
            used: taken,
            balance: type.max_days_per_year - taken
        };
    });

    res.json(balanceSheet);

  } catch (error) {
    console.error("Balance Error:", error);
    res.status(500).json({ message: 'Error fetching balance' });
  }
};

// --- SETTINGS (CRUD) ---

exports.createType = async (req, res) => {
  try {
    const { name, max_days_per_year, is_paid } = req.body;
    if (!name) return res.status(400).json({ message: 'Name required' });
    await db('leave_types').insert({ name, max_days_per_year, is_paid: Boolean(is_paid) });
    res.status(201).json({ message: 'Created' });
  } catch (error) { res.status(500).json({ message: 'Error' }); }
};

exports.updateType = async (req, res) => {
  try {
    await db('leave_types').where({ id: req.params.id }).update(req.body);
    res.json({ message: 'Updated' });
  } catch (error) { res.status(500).json({ message: 'Error' }); }
};

exports.deleteType = async (req, res) => {
  try {
    const used = await db('leave_applications').where({ leave_type_id: req.params.id }).first();
    if (used) return res.status(400).json({ message: 'Cannot delete used type' });
    await db('leave_types').where({ id: req.params.id }).del();
    res.json({ message: 'Deleted' });
  } catch (error) { res.status(500).json({ message: 'Error' }); }
};