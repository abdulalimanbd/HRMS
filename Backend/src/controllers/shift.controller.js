const db = require('../config/db');

// ১. শিফট ইনফো দেখা
exports.getShift = async (req, res) => {
  try {
    // আমরা আপাতত ১টি ডিফল্ট শিফট নিয়েই কাজ করছি (General Shift)
    const shift = await db('shifts').where({ id: 1 }).first();
    res.json(shift);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching shift' });
  }
};

// ২. শিফট আপডেট করা
exports.updateShift = async (req, res) => {
  try {
    const { start_time, end_time, grace_minutes, late_after_minutes } = req.body;
    
    await db('shifts').where({ id: 1 }).update({
      start_time,
      end_time,
      grace_minutes,
      late_after_minutes,
      updated_at: new Date()
    });

    res.json({ message: 'Shift Rules Updated Successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating shift' });
  }
};