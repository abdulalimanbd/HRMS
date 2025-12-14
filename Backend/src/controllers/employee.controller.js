const db = require('../config/db');

// ১. সব এমপ্লয়ি দেখা
exports.getAllEmployees = async (req, res) => {
  try {
    const employees = await db('employees').orderBy('created_at', 'desc');
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching employees' });
  }
};

// ২. নির্দিষ্ট এমপ্লয়ি দেখা
exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await db('employees').where({ id: req.params.id }).first();
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching employee' });
  }
};

// ৩. নতুন এমপ্লয়ি তৈরি করা (FIXED)
exports.createEmployee = async (req, res) => {
  try {
    const { email, basic_salary, device_user_id, ...otherData } = req.body;
    
    // ১. ইমেইল ডুপ্লিকেট চেক
    if (email) {
      const exists = await db('employees').where({ email }).first();
      if (exists) return res.status(400).json({ message: 'Email already exists' });
    }

    // ২. অটোমেটিক এমপ্লয়ি আইডি জেনারেট
    const lastEmployee = await db('employees').orderBy('created_at', 'desc').first();
    let newEmployeeId = 'EMP-001';

    if (lastEmployee && lastEmployee.employee_id) {
      const currentIdPart = lastEmployee.employee_id.split('-')[1];
      const currentNumber = parseInt(currentIdPart);
      if (!isNaN(currentNumber)) {
        newEmployeeId = `EMP-${String(currentNumber + 1).padStart(3, '0')}`;
      }
    }

    // ৩. ডাটা স্যানিটাইজেশন (খালি স্ট্রিং থাকলে 0 বা null করা)
    // এরর ফিক্স: basic_salary যদি খালি থাকে তবে 0, device_user_id খালি থাকলে null
    const safeSalary = basic_salary === '' ? 0 : basic_salary;
    const safeDeviceId = device_user_id === '' ? null : device_user_id;

    // ৪. ডাটা ইনসার্ট করা
    const employeeData = {
      ...otherData,
      email,
      basic_salary: safeSalary,
      device_user_id: safeDeviceId,
      employee_id: newEmployeeId
    };

    const [newEmployee] = await db('employees').insert(employeeData).returning('*');
    res.status(201).json(newEmployee);

  } catch (error) {
    console.error(error); // টার্মিনালে এরর দেখার জন্য
    res.status(500).json({ message: 'Error creating employee', error: error.message });
  }
};

// ৪. আপডেট করা (FIXED)
exports.updateEmployee = async (req, res) => {
  try {
    const { basic_salary, device_user_id, ...otherData } = req.body;

    // আপডেটের সময়ও একই চেক
    const safeSalary = basic_salary === '' ? 0 : basic_salary;
    const safeDeviceId = device_user_id === '' ? null : device_user_id;

    await db('employees').where({ id: req.params.id }).update({
      ...otherData,
      basic_salary: safeSalary,
      device_user_id: safeDeviceId,
      updated_at: new Date()
    });
    res.json({ message: 'Employee updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating employee' });
  }
};

// ৫. ডিলিট করা
exports.deleteEmployee = async (req, res) => {
  try {
    await db('employees').where({ id: req.params.id }).del();
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting employee' });
  }
};

// ৬. এমপ্লয়ি হিস্ট্রি (লোন ও ওভারটাইম)
exports.getEmployeeHistory = async (req, res) => {
  try {
    const { id } = req.params;

    // A. লোন
    const loans = await db('salary_advances')
      .where({ employee_id: id })
      .orderBy('date', 'desc');

    // B. ওভারটাইম লগ
    const settings = await db('company_settings').first();
    const weekendDays = settings?.weekend ? settings.weekend.split(',') : ['Friday'];

    const attendance = await db('attendances')
      .where({ employee_id: id, status: 'present' })
      .orderBy('date', 'desc');

    const overtimeLogs = attendance.filter(att => {
        const dayName = new Date(att.date).toLocaleDateString('en-US', { weekday: 'long' });
        return weekendDays.includes(dayName);
    }).map(ot => ({
        ...ot,
        day_name: new Date(ot.date).toLocaleDateString('en-US', { weekday: 'long' })
    }));

    // C. লেজার এবং পেমেন্ট হিস্ট্রি
    const payruns = await db('payrun_items')
      .join('payruns', 'payrun_items.payrun_id', 'payruns.id')
      .select('payruns.month_year', 'payruns.created_at', 'payrun_items.salary_breakdown')
      .where('payrun_items.employee_id', id)
      .orderBy('payruns.month_year', 'desc');

    const ledger = [];
    const otPaymentHistory = [];

    payruns.forEach(run => {
        let breakdown = [];
        try { breakdown = typeof run.salary_breakdown === 'string' ? JSON.parse(run.salary_breakdown) : run.salary_breakdown; } catch (e) {}

        if (Array.isArray(breakdown)) {
            const loanItem = breakdown.find(b => b.type === 'deduction' && (b.name.toLowerCase().includes('loan') || b.name.toLowerCase().includes('advance')));
            if (loanItem && loanItem.amount > 0) {
                ledger.push({ month: run.month_year, description: loanItem.name, amount: loanItem.amount, date: run.created_at });
            }
            const otItem = breakdown.find(b => b.type === 'earning' && (b.name.toLowerCase().includes('weekend') || b.name.toLowerCase().includes('ot')));
            if (otItem && otItem.amount > 0) {
                otPaymentHistory.push({ month: run.month_year, description: otItem.name, amount: otItem.amount, date: run.created_at });
            }
        }
    });

    res.json({ loans, overtimeLogs, ledger, otPaymentHistory });

  } catch (error) {
    res.status(500).json({ message: 'Error fetching history' });
  }
};