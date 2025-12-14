const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settings.controller');

// Company Info
router.get('/company', settingsController.getCompanyInfo);
router.put('/company', settingsController.updateCompanyInfo);

// Late Policy History Routes
router.get('/policies', settingsController.getLatePolicies);
router.post('/policies', settingsController.addLatePolicy);
router.delete('/policies/:id', settingsController.deleteLatePolicy);

module.exports = router;