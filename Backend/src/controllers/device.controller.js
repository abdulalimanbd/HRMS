const deviceService = require('../services/device.service');
const db = require('../config/db');

exports.syncDevice = async (req, res) => {
  try {
    // সেটিংস থেকে আইপি নেওয়া (যদি আমরা সেটিংসে আইপি সেভ করার ব্যবস্থা করি)
    // আপাতত সরাসরি সার্ভিস কল করছি
    const result = await deviceService.syncAttendance();
    
    if (result.success) {
        res.json(result);
    } else {
        res.status(500).json(result);
    }
  } catch (error) {
    res.status(500).json({ message: 'Sync process error' });
  }
};

// এমপ্লয়ির ডিভাইস আইডি সেট করা
exports.mapEmployee = async (req, res) => {
    try {
        const { employee_id, device_user_id } = req.body;
        await db('employees').where({ id: employee_id }).update({ device_user_id });
        res.json({ message: 'Mapped successfully' });
    } catch (e) { res.status(500).json({message:'Error mapping'}); }
};