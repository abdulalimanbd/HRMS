const ZKLib = require('zklib-js');
const db = require('../config/db');

class DeviceService {
  constructor(ip, port = 4370) {
    this.ip = ip;
    this.port = port;
    this.zk = new ZKLib(ip, port, 10000, 4000); 
  }

  async syncAttendance() {
    try {
      console.log(`------------------------------------------------`);
      console.log(`Connecting to device at ${this.ip}...`);
      
      await this.zk.createSocket(); 
      console.log('✅ Socket Connected!');

      // লগ আনা
      const logs = await this.zk.getAttendances();
      
      // ডিসকানেক্ট (সেফটি)
      try { await this.zk.disconnect(); } catch(e) {}

      if (!logs || !logs.data || logs.data.length === 0) {
          return { success: true, message: 'Connected, but NO LOGS found.' };
      }

      console.log(`📦 Received ${logs.data.length} logs from device.`);
      
      // --- DEBUGGING: প্রথম ২টা লগ প্রিন্ট করে দেখি ---
      if (logs.data.length > 0) {
          console.log("🔍 RAW DATA SAMPLE (First Log):", JSON.stringify(logs.data[logs.data.length - 1])); 
          // (আমরা শেষেরটা দেখছি কারণ সেটাই লেটেস্ট)
      }

      let newCount = 0;
      let skippedCount = 0;
      
      // লুপ
      for (const log of logs.data) {
        try {
            // ১. ডিভাইস ইউজার আইডি চেক
            const deviceUserId = log.deviceUserId;
            
            // ২. টাইম চেক
            const punchTime = new Date(log.recordTime);
            if (isNaN(punchTime.getTime())) continue;

            const dateStr = punchTime.toISOString().split('T')[0];
            const timeStr = punchTime.toTimeString().split(' ')[0];

            // ৩. ডাটাবেসে এমপ্লয়ি খোঁজা
            // আমরা চেক করছি: employees টেবিলে device_user_id কলামে এই আইডি আছে কি না
            const employee = await db('employees').where({ device_user_id: deviceUserId }).first();

            if (!employee) {
                // ডিবাগিং: যদি এমপ্লয়ি না পাওয়া যায়
                // console.log(`⚠️ Unknown User ID from Device: ${deviceUserId}`);
                skippedCount++;
                continue;
            }

            // ৪. এটেন্ডেন্স সেভ
            const exists = await db('attendances')
              .where({ employee_id: employee.id, date: dateStr })
              .first();

            if (!exists) {
              await db('attendances').insert({
                employee_id: employee.id,
                date: dateStr,
                in_time: timeStr,
                status: 'present'
              });
              newCount++;
            } else {
              if (exists.in_time && timeStr > exists.in_time) {
                  if (!exists.out_time || timeStr > exists.out_time) {
                      await db('attendances').where({ id: exists.id }).update({
                          out_time: timeStr
                      });
                  }
              }
            }
        } catch (innerErr) { continue; }
      }

      console.log(`------------------------------------------------`);
      console.log(`✅ Sync Summary:`);
      console.log(`   - Total Logs from Device: ${logs.data.length}`);
      console.log(`   - New Entries Saved: ${newCount}`);
      console.log(`   - Skipped (Unknown User ID): ${skippedCount}`);
      console.log(`------------------------------------------------`);

      return { success: true, message: `Synced. New: ${newCount}, Skipped: ${skippedCount}` };

    } catch (error) {
      console.error('❌ Device Error:', error);
      try { await this.zk.disconnect(); } catch(e) {}
      return { success: false, message: `Error: ${error.message}` };
    }
  }
}

module.exports = new DeviceService('192.168.68.103');