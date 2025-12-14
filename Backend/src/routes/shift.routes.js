const express = require('express');
const router = express.Router();
const shiftController = require('../controllers/shift.controller');

router.get('/', shiftController.getShift);
router.put('/', shiftController.updateShift);

module.exports = router;