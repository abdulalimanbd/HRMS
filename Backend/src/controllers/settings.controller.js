const db = require('../config/db');

// ১. কোম্পানির তথ্য দেখা
exports.getCompanyInfo = async (req, res) => {
  try {
    const info = await db('company_settings').where({ id: 1 }).first();
    if (info) {
        info.late_rule_enabled = Boolean(info.late_rule_enabled);
    }
    res.json(info);
  } catch (error) {
    console.error("Get Company Error:", error);
    res.status(500).json({ message: 'Error fetching settings' });
  }
};

// ২. কোম্পানির তথ্য আপডেট করা
exports.updateCompanyInfo = async (req, res) => {
  try {
    const { 
        company_name, address, phone, email, website, 
        currency_symbol, weekend,
        late_rule_enabled, late_penalty_type, late_deduct_leave_id, late_rule_effective_from, late_calc_method
    } = req.body;
    
    // সেইফটি চেক: খালি স্ট্রিং হলে নাল করা
    const safeLeaveId = late_deduct_leave_id === '' ? null : late_deduct_leave_id;
    const safeDate = late_rule_effective_from === '' ? null : late_rule_effective_from;

    await db('company_settings').where({ id: 1 }).update({
      company_name, address, phone, email, website,
      currency_symbol, weekend,
      
      late_rule_enabled: Boolean(late_rule_enabled),
      late_penalty_type,
      late_deduct_leave_id: safeLeaveId,
      late_rule_effective_from: safeDate,
      late_calc_method,
      
      updated_at: new Date()
    });

    res.json({ message: 'Settings updated successfully!' });
  } catch (error) {
    console.error("Update Company Error:", error);
    res.status(500).json({ message: 'Error updating settings' });
  }
};

// --- LATE POLICY MANAGEMENT ---

// ৩. সব পলিসি দেখা
exports.getLatePolicies = async (req, res) => {
  try {
    const policies = await db('late_policies')
        .orderBy('effective_from', 'desc');
    res.json(policies);
  } catch (error) {
    // টেবিল না থাকলে এরর হ্যান্ডল করা
    console.error("Get Policies Error:", error.message);
    res.status(500).json({ message: 'Error fetching policies. Did you run migration?' });
  }
};

// ৪. নতুন পলিসি যোগ করা (FIXED)
exports.addLatePolicy = async (req, res) => {
  try {
    const { effective_from, penalty_type, calc_method, deduct_leave_id } = req.body;
    
    if (!effective_from) {
        return res.status(400).json({ message: 'Effective Date is required' });
    }

    // ইনপুট স্যানিটাইজেশন (খালি স্ট্রিং -> নাল)
    const safeLeaveId = (!deduct_leave_id || deduct_leave_id === '') ? null : deduct_leave_id;

    // ডুপ্লিকেট চেক
    const existing = await db('late_policies').where({ effective_from }).first();
    if(existing) {
        return res.status(400).json({ message: 'A policy already exists for this date.' });
    }

    await db('late_policies').insert({
        effective_from,
        penalty_type,
        calc_method,
        deduct_leave_id: safeLeaveId,
        is_active: true
    });

    res.json({ message: 'New Policy Added Successfully' });

  } catch (error) {
    console.error("❌ Add Policy Error:", error); // বিস্তারিত এরর লগ
    res.status(500).json({ message: 'Server Error: Could not add policy', error: error.message });
  }
};

// ৫. পলিসি ডিলিট
exports.deleteLatePolicy = async (req, res) => {
  try {
    await db('late_policies').where({ id: req.params.id }).del();
    res.json({ message: 'Policy Deleted' });
  } catch (error) {
    console.error("Delete Policy Error:", error);
    res.status(500).json({ message: 'Error deleting policy' });
  }
};