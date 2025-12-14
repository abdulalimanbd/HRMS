const db = require('../config/db');

// ১. ডেট রেঞ্জ এটেন্ডেন্স রিপোর্ট
exports.getAttendanceReport = async (req, res) => {
  try {
    const { fromDate, toDate, employee_id } = req.query;

    let query = db('attendances')
      .join('employees', 'attendances.employee_id', 'employees.id')
      .select(
        'attendances.date',
        'attendances.in_time',
        'attendances.out_time',
        'attendances.status',
        'attendances.late_minutes',
        'employees.first_name',
        'employees.last_name',
        'employees.employee_id as code',
        'employees.designation'
      )
      .whereBetween('attendances.date', [fromDate, toDate])
      .orderBy('attendances.date', 'asc')
      .orderBy('employees.employee_id', 'asc');

    if (employee_id) {
        query = query.where('attendances.employee_id', employee_id);
    }

    const report = await query;

    // শিফট ইনফো (ফ্রন্টএন্ডে সামারি ক্যালকুলেশনের জন্য লাগবে)
    const shift = await db('shifts').first();
    
    res.json({
        data: report,
        shift: {
            start: shift ? shift.start_time : '09:00:00',
            end: shift ? shift.end_time : '17:00:00'
        }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error generating report' });
  }
};

// ২. স্যালারি সামারি রিপোর্ট
exports.getSalaryReport = async (req, res) => {
  try {
    const { fromMonth, toMonth } = req.query; // YYYY-MM

    const report = await db('payrun_items')
      .join('payruns', 'payrun_items.payrun_id', 'payruns.id')
      .join('employees', 'payrun_items.employee_id', 'employees.id')
      .select(
        'payruns.month_year',
        'employees.first_name',
        'employees.last_name',
        'employees.employee_id as code',
        'payrun_items.gross_salary',
        'payrun_items.total_additions',
        'payrun_items.total_deductions',
        'payrun_items.net_payable'
      )
      .whereBetween('payruns.month_year', [fromMonth, toMonth])
      .orderBy('payruns.month_year', 'asc');

    res.json(report);

  } catch (error) {
    res.status(500).json({ message: 'Error generating salary report' });
  }
};