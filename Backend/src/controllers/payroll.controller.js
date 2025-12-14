const db = require('../config/db');
const auditService = require('../services/audit.service'); // <--- এই লাইনটি যোগ করুন

// ==========================================
// PART 1: SALARY COMPONENTS (Settings)
// ==========================================

// ১. সব কম্পোনেন্ট দেখা
exports.getComponents = async (req, res) => {
  try {
    const components = await db('salary_components').orderBy('id', 'asc');
    res.json(components);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching components' });
  }
};

// ২. নতুন কম্পোনেন্ট তৈরি
exports.createComponent = async (req, res) => {
  try {
    const { name, type } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });
    
    await db('salary_components').insert({ name, type, is_active: true });
    res.status(201).json({ message: 'Component Added Successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error adding component' });
  }
};

// ৩. কম্পোনেন্ট আপডেট
exports.updateComponent = async (req, res) => {
  try {
    const { id } = req.params;
    await db('salary_components').where({ id }).update(req.body);
    res.json({ message: 'Component Updated Successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating component' });
  }
};

// ৪. কম্পোনেন্ট ডিলিট
exports.deleteComponent = async (req, res) => {
  try {
    const { id } = req.params;
    await db('salary_components').where({ id }).del();
    res.json({ message: 'Component Deleted Successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting component' });
  }
};

// ==========================================
// PART 2: EMPLOYEE SALARY STRUCTURE
// ==========================================

// ৫. স্যালারি সেট করা
exports.setSalary = async (req, res) => {
  try {
    const { employee_id, gross_salary, breakdown, effective_from } = req.body;
    
    await db('employee_salaries').insert({
      employee_id,
      gross_salary,
      breakdown: JSON.stringify(breakdown),
      effective_from
    });

    await db('employees').where({ id: employee_id }).update({ basic_salary: gross_salary });
    res.json({ message: 'Salary Structure Saved!' });
  } catch (error) {
    res.status(500).json({ message: 'Error saving salary' });
  }
};

// ৬. নির্দিষ্ট এমপ্লয়ির স্যালারি দেখা
exports.getEmployeeSalary = async (req, res) => {
  try {
    const { id } = req.params;
    const salary = await db('employee_salaries')
        .where({ employee_id: id })
        .orderBy('created_at', 'desc')
        .first();
    res.json(salary || null);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching salary' });
  }
};

// ৭. সব এমপ্লয়ির স্যালারি লিস্ট (Overview)
exports.getAllSalaries = async (req, res) => {
  try {
    const list = await db('employees')
      .leftJoin('employee_salaries', 'employees.id', 'employee_salaries.employee_id')
      .distinctOn('employees.id')
      .select(
        'employees.id as employee_id',
        'employees.first_name',
        'employees.last_name',
        'employees.employee_id as code',
        'employees.designation',
        'employee_salaries.gross_salary',
        'employee_salaries.effective_from',
        'employee_salaries.created_at as setup_date'
      )
      .orderBy('employees.id')
      .orderBy('employee_salaries.created_at', 'desc');
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching list' });
  }
};

// ==========================================
// PART 3: LOAN MANAGEMENT
// ==========================================

// ৮. নতুন লোন এন্ট্রি
exports.addAdvance = async (req, res) => {
  try {
    const { employee_id, amount, installments, monthly_deduction, month_year, reason, loan_date } = req.body;
    await db('salary_advances').insert({
        employee_id, amount, installments, monthly_deduction, month_year, reason,
        date: loan_date || new Date(), status: 'running', paid_amount: 0
    });
    // --- AUDIT LOG ---
    await auditService.log('CREATE', 'LOAN', `Added loan of ${amount}Tk for Employee ID: ${employee_id}`, req);
    res.json({ message: 'Advance added successfully' });
  } catch (err) { 
    res.status(500).json({ message: 'Error adding advance' }); 
  }
};

// ৯. সব লোন লিস্ট
exports.getAllLoans = async (req, res) => {
  try {
    const loans = await db('salary_advances')
      .join('employees', 'salary_advances.employee_id', 'employees.id')
      .select('salary_advances.*', 'employees.first_name', 'employees.last_name', 'employees.employee_id as emp_code', 'employees.designation')
      .orderBy('salary_advances.date', 'desc');
    res.json(loans);
  } catch (error) { res.status(500).json({ message: 'Error' }); }
};

// ১০. লোন ডিলিট
exports.deleteLoan = async (req, res) => {
  try {
    const { id } = req.params;
    const loan = await db('salary_advances').where({ id }).first();
    if (loan && loan.paid_amount > 0) return res.status(400).json({ message: 'Cannot delete: Loan partially paid.' });
    await db('salary_advances').where({ id }).del();
    res.json({ message: 'Loan Entry Deleted' });
  } catch (error) { res.status(500).json({ message: 'Error' }); }
};

// ১১. লোন আপডেট
exports.updateLoan = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, installments, monthly_deduction, loan_date, month_year, reason } = req.body;
    await db('salary_advances').where({ id }).update({
        amount, installments, monthly_deduction, 
        date: loan_date ? new Date(loan_date) : undefined, 
        month_year, reason, updated_at: new Date()
    });
    res.json({ message: 'Loan Updated Successfully' });
  } catch (error) { res.status(500).json({ message: 'Error' }); }
};

// ==========================================
// PART 4: PAYRUN GENERATION (CORE LOGIC)
// ==========================================

// ১২. বেতন জেনারেট করা (Late History + Loan + OT)
exports.generatePayrun = async (req, res) => {
  try {
    const { month_year } = req.body; // "2025-12"
    console.log(`\n========== GENERATING PAYROLL FOR: ${month_year} ==========`);

    // A. ডুপ্লিকেট চেক
    const existing = await db('payruns').where({ month_year }).first();
    if (existing) return res.status(400).json({ message: 'Payrun already exists! Delete first.' });

    // B. পলিসি এবং সেটিংস চেক
    // ১. লেট পলিসি হিস্ট্রি চেক (Effective Date অনুযায়ী)
    const payrunDate = new Date(`${month_year}-01`);
    
    const activePolicy = await db('late_policies')
        .where('effective_from', '<=', payrunDate)
        .where('is_active', true)
        .orderBy('effective_from', 'desc')
        .first();

    const applyLatePolicy = !!activePolicy;
    const lateMethod = activePolicy?.calc_method || 'monthly';
    const penaltyMode = activePolicy?.penalty_type || 'salary'; // আপাতত স্যালারি ডিডাকশনই প্রায়োরিটি

    // ২. উইকেন্ড সেটিংস (ওভারটাইমের জন্য)
    const settings = await db('company_settings').first();
    const weekendDays = settings?.weekend ? settings.weekend.split(',').map(d => d.trim().toLowerCase()) : ['friday'];

    console.log(`ℹ️ Policy: ${applyLatePolicy ? 'ACTIVE' : 'OFF'} | Method: ${lateMethod} | Weekend: ${weekendDays}`);

    // C. এমপ্লয়ি ডাটা আনা
    const employees = await db('employees')
      .leftJoin('employee_salaries', 'employees.id', 'employee_salaries.employee_id')
      .distinctOn('employees.id')
      .select('employees.id', 'employees.first_name', 'employee_salaries.gross_salary', 'employee_salaries.breakdown')
      .where('employees.status', 'active')
      .orderBy('employees.id')
      .orderBy('employee_salaries.created_at', 'desc');

    if (!employees.length) return res.status(400).json({ message: 'No active employees found.' });

    // D. ড্রাফট পে-রোল তৈরি
    const [payrun] = await db('payruns').insert({ month_year, status: 'draft' }).returning('*');
    const payrunItems = [];

    // তারিখ রেঞ্জ
    const [year, month] = month_year.split('-');
    const startDate = `${month_year}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const endDate = `${month_year}-${lastDay}`;

    // E. লুপ চালিয়ে ক্যালকুলেশন
    for (const emp of employees) {
      if (!emp.gross_salary) continue;

      let breakdown = [];
      try { breakdown = typeof emp.breakdown === 'string' ? JSON.parse(emp.breakdown) : (emp.breakdown || []); } catch (e) { breakdown = []; }

      // --- 1. বেসিক এবং অন্যান্য আর্নিং/ডিডাকশন আলাদা করা ---
      let basicSalary = 0;
      let otherAdditions = 0;
      let fixedDeductions = 0; // Tax etc.

      if (Array.isArray(breakdown)) {
          breakdown.forEach(item => {
            const amount = Number(item.amount || 0);
            const name = item.name ? item.name.toLowerCase() : '';
            if (item.type === 'earning') {
                if (name.includes('basic')) basicSalary = amount;
                else otherAdditions += amount;
            } else {
                fixedDeductions += amount;
            }
          });
      } else { basicSalary = Number(emp.gross_salary); }

      // --- 2. LATE PENALTY (History Policy Based) ---
      let lateDeductionAmount = 0;
      
      if (applyLatePolicy) {
          const lates = await db('attendances')
            .where({ employee_id: emp.id, status: 'late', is_late_waived: false })
            .whereBetween('date', [startDate, endDate])
            .orderBy('date', 'asc');

          let penaltyDays = 0;

          if (lateMethod === 'monthly') {
              penaltyDays = Math.floor(lates.length / 3);
          } else if (lateMethod === 'consecutive') {
              let count = 0;
              let prevDate = null;
              for (const record of lates) {
                  const currDate = new Date(record.date);
                  // consecutive logic simplification: check attendance sequence
                  if (prevDate) {
                      const diffTime = Math.abs(currDate - prevDate);
                      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                      // যদি ৩ দিনের বেশি গ্যাপ না থাকে তবে সিকোয়েন্স ধরলাম (উইকেন্ড হ্যান্ডলিং জটিল, তাই সিম্পল)
                      if (diffDays <= 3) count++; 
                      else count = 1;
                  } else { count = 1; }

                  if (count === 3) {
                      penaltyDays++;
                      count = 0;
                  }
                  prevDate = currDate;
              }
          }

          if (penaltyDays > 0) {
              const oneDaySalary = Number(emp.gross_salary) / 30;
              lateDeductionAmount = Math.round(oneDaySalary * penaltyDays);
              breakdown.push({ name: `Late Penalty (${penaltyDays} day/s)`, type: 'deduction', amount: lateDeductionAmount, mode: 'auto' });
          }
      }

      // --- 3. LOAN/ADVANCE ---
      const activeLoans = await db('salary_advances')
        .where({ employee_id: emp.id, status: 'running' })
        .andWhere('month_year', '<=', month_year) // লোন শুরুর মাস চেক
        .andWhereRaw('paid_amount < amount');

      let loanDeduction = 0;
      for (const loan of activeLoans) {
        const remaining = loan.amount - loan.paid_amount;
        let cutAmount = Math.min(loan.monthly_deduction, remaining);
        if (cutAmount > 0) {
            loanDeduction += cutAmount;
            breakdown.push({ name: `Advance Adj`, type: 'deduction', amount: cutAmount, mode: 'auto' });
        }
      }

      // --- 4. OVERTIME (Weekend Work) ---
      const presentDays = await db('attendances')
        .where({ employee_id: emp.id })
        .whereIn('status', ['present', 'late'])
        .whereBetween('date', [startDate, endDate]);

      let otDays = 0;
      for (const att of presentDays) {
          const dayName = new Date(att.date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
          if (weekendDays.includes(dayName)) otDays++;
      }

      let otAmount = 0;
      if (otDays > 0) {
          const daily = Number(emp.gross_salary) / 30;
          otAmount = Math.round(daily * otDays);
          // ওভারটাইম আর্নিং এ যোগ হবে
          breakdown.push({ name: `Holiday OT (${otDays} days)`, type: 'earning', amount: otAmount, mode: 'auto' });
      }

      // --- 5. FINAL CALCULATION ---
      const totalAddFinal = otherAdditions + otAmount; 
      const totalDedFinal = fixedDeductions + loanDeduction + lateDeductionAmount;
      
      // Net = (Basic + OtherAdditions + OT) - (FixedDeductions + Loan + Late)
      const netPayable = (basicSalary + totalAddFinal) - totalDedFinal;

      payrunItems.push({
        payrun_id: payrun.id,
        employee_id: emp.id,
        gross_salary: emp.gross_salary,
        total_additions: totalAddFinal, // OT সহ
        total_deductions: totalDedFinal, // Loan + Late সহ
        net_payable: netPayable,
        salary_breakdown: JSON.stringify(breakdown)
      });
    }

    // F. সেভ করা
    if (payrunItems.length > 0) {
      await db('payrun_items').insert(payrunItems);
      console.log('✅ Payrun Generation Completed.');
      // --- AUDIT LOG ---
      await auditService.log('CREATE', 'PAYROLL', `Generated Salary for ${month_year}`, req);
      res.status(201).json({ message: 'Success', payrun_id: payrun.id });
    } else {
      await db('payruns').where({ id: payrun.id }).del();
      res.status(400).json({ message: 'No salary generated (check salary structure).' });
    }

  } catch (error) {
    console.error("Critical Error:", error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// ==========================================
// PART 5: PAYRUN HISTORY & ACTIONS
// ==========================================

// ১৩. সব পে-রোল লিস্ট
exports.getAllPayruns = async (req, res) => {
  try {
    const list = await db('payruns').orderBy('month_year', 'desc');
    res.json(list);
  } catch (error) { res.status(500).json({ message: 'Error' }); }
};

// ১৪. নির্দিষ্ট পে-রোল ডিটেইলস (Sheet)
exports.getPayrunDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const payrun = await db('payruns').where({ id }).first();
    const items = await db('payrun_items')
      .join('employees', 'payrun_items.employee_id', 'employees.id')
      .select('payrun_items.*', 'employees.first_name', 'employees.last_name', 'employees.employee_id as code', 'employees.designation')
      .where({ payrun_id: id });
    res.json({ payrun, items });
  } catch (error) { res.status(500).json({ message: 'Error' }); }
};

// ১৫. পে-রোল ডিলিট
exports.deletePayrun = async (req, res) => {
  try {
    const { id } = req.params;
    await db('payruns').where({ id }).del();
    res.json({ message: 'Deleted' });
  } catch (error) { res.status(500).json({ message: 'Error' }); }
};

// ১৬. স্ট্যাটাস আপডেট (Paid)
exports.updatePayrunStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await db('payruns').where({ id }).update({ status, updated_at: new Date() });
    res.json({ message: `Marked as ${status}` });
  } catch (error) { res.status(500).json({ message: 'Error' }); }
};

// ১৭. পে-স্লিপ ডাটা (Single)
exports.getPayslip = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await db('payrun_items')
      .join('employees', 'payrun_items.employee_id', 'employees.id')
      .join('payruns', 'payrun_items.payrun_id', 'payruns.id')
      .select('payrun_items.*', 'payruns.month_year', 'payruns.created_at as run_date', 
              'employees.first_name', 'employees.last_name', 'employees.employee_id as code', 
              'employees.designation', 'employees.department', 'employees.joining_date', 
              'employees.bank_name', 'employees.bank_account_no')
      .where('payrun_items.id', id).first();

    if (!item) return res.status(404).json({ message: 'Payslip not found' });
    const company = await db('company_settings').first();
    res.json({ slip: item, company });
  } catch (error) { res.status(500).json({ message: 'Error fetching payslip' }); }
};