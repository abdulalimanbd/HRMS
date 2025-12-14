const db = require('../config/db');

exports.getLogs = async (req, res) => {
  try {
    const logs = await db('audit_logs').orderBy('created_at', 'desc').limit(100); // লাস্ট ১০০টা লগ
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching logs' });
  }
};