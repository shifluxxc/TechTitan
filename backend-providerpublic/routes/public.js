const express = require('express');
const publicController = require('../controllers/publicController');

const router = express.Router();

router.get('/info', publicController.getHealthInfo);
router.get('/facilities', publicController.getFacilities);

module.exports = router;


