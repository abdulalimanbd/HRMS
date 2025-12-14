const db = require('../config/db');

class AuditService {
  // লগ সেভ করার ফাংশন
  async log(action, module, description, req = null) {
    try {
      // রিকোয়েস্ট থেকে ইউজারের নাম বের করার চেষ্টা
      const userName = req && req.user ? `${req.user.first_name} (${req.user.role})` : 'System/Admin';
      const ip = req ? req.ip : '127.0.0.1';

      await db('audit_logs').insert({
        action,
        module,
        description,
        user_name: userName,
        ip_address: ip
      });
      
      console.log(`📝 Audit Log: [${module}] ${description}`);
    } catch (error) {
      console.error("Audit Log Failed:", error.message);
    }
  }
}

module.exports = new AuditService();