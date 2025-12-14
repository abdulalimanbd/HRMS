const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leave.controller');

// Applications
router.get('/', leaveController.getAllLeaves);
router.post('/apply', leaveController.applyLeave);
router.put('/:id/status', leaveController.updateStatus);

// Balance Check (NEW)
router.get('/balance/:id', leaveController.getEmployeeBalance);

// Settings (Types)
router.get('/types', leaveController.getLeaveTypes);
router.post('/types', leaveController.createType);
router.put('/types/:id', leaveController.updateType);
router.delete('/types/:id', leaveController.deleteType);

module.exports = router;