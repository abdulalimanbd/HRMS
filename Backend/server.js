require('dotenv').config();
require('./src/config/db'); // ডাটাবেস কানেকশন

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const os = require('os');

// --- Route Imports (সবগুলো ফাইল ঠিকমতো ইম্পোর্ট করা হচ্ছে) ---
const authRoutes = require('./src/routes/auth.routes');
const employeeRoutes = require('./src/routes/employee.routes');
const attendanceRoutes = require('./src/routes/attendance.routes');
const leaveRoutes = require('./src/routes/leave.routes');
const settingsRoutes = require('./src/routes/settings.routes');
const shiftRoutes = require('./src/routes/shift.routes');
const payrollRoutes = require('./src/routes/payroll.routes');
const dashboardRoutes = require('./src/routes/dashboard.routes');
const deviceRoutes = require('./src/routes/device.routes');
const reportRoutes = require('./src/routes/report.routes'); // <--- এটা নিশ্চিত করুন

const app = express();
const PORT = process.env.PORT || 5050;

// --- Middlewares ---
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// লোকাল আইপি বের করার ফাংশন
const getLocalIpAddress = () => {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
};

// --- API Routes Connection (সবগুলো কানেক্টেড) ---
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/device', deviceRoutes);
app.use('/api/reports', reportRoutes); // <--- এখানেও নিশ্চিত করুন
app.use('/api/audit', require('./src/routes/audit.routes'));

// টেস্ট রাউট
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Smart HRM Backend is Running!',
    server_ip: getLocalIpAddress(),
    timestamp: new Date(),
  });
});

// সার্ভার চালু
app.listen(PORT, '0.0.0.0', () => {
  const ip = getLocalIpAddress();
  console.log(`-----------------------------------------`);
  console.log(`🚀 Server is running locally: http://localhost:${PORT}`);
  console.log(`📡 Network/WiFi Access:       http://${ip}:${PORT}`);
  console.log(`-----------------------------------------`);
});