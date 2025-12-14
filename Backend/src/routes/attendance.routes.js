const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendance.controller');

router.get('/daily', attendanceController.getDailyAttendance);
router.post('/punch', attendanceController.manualPunch);
router.post('/recalculate', attendanceController.recalculateDaily);

module.exports = router;