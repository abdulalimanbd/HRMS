const db = require('../config/db');

exports.getStats = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const currentMonth = today.slice(0, 7); // "2025-12"

    // ১. মোট অ্যাক্টিভ এমপ্লয়ি
    const employeeCount = await db('employees')
      .where('status', 'active')
      .count('id as count')
      .first();

    // ২. আজকের উপস্থিতি (Present + Late)
    const presentCount = await db('attendances')
      .where('date', today)
      .whereIn('status', ['present', 'late'])
      .count('id as count')
      .first();

    // ৩. পেন্ডিং ছুটির আবেদন
    const pendingLeaves = await db('leave_applications')
      .where('status', 'pending')
      .count('id as count')
      .first();

    // ৪. এই মাসের মোট বেতন খরচ (Net Payable যোগফল)
    // প্রথমে পে-রান আইডি বের করি
    const payrun = await db('payruns')
      .where('month_year', currentMonth)
      .first();
    
    let totalExpense = 0;
    if (payrun) {
      const expense = await db('payrun_items')
        .where('payrun_id', payrun.id)
        .sum('net_payable as total')
        .first();
      totalExpense = expense.total || 0;
    }

    // ৫. লেটেস্ট ৫টি অ্যাক্টিভিটি (Optional: Audit Log বা Recent Leave)
    const recentLeaves = await db('leave_applications')
      .join('employees', 'leave_applications.employee_id', 'employees.id')
      .select('employees.first_name', 'leave_applications.days_count', 'leave_applications.status')
      .orderBy('leave_applications.created_at', 'desc')
      .limit(5);

    res.json({
      totalEmployees: employeeCount.count,
      presentToday: presentCount.count,
      pendingLeaves: pendingLeaves.count,
      totalExpense: totalExpense,
      recentActivity: recentLeaves
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error loading stats' });
  }
};