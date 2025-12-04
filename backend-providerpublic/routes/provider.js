const express = require('express');
const authMiddleware = require('../middleware/auth');
const providerController = require('../controllers/providerController');

const router = express.Router();

router.use(authMiddleware);

router.get('/patients', providerController.getPatients);
router.get('/patients/:id/vitals', providerController.getPatientVitals);
router.get('/patients/:id/notes', providerController.getPatientNotes);
router.post('/patients/:id/notes', providerController.createPatientNote);

module.exports = router;


