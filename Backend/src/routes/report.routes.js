const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');

router.get('/attendance', reportController.getAttendanceReport);
router.get('/salary', reportController.getSalaryReport);

module.exports = router;