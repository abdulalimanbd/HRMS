const express = require('express');
const router = express.Router();
const deviceController = require('../controllers/device.controller');

router.post('/sync', deviceController.syncDevice);
router.post('/map', deviceController.mapEmployee);

module.exports = router;