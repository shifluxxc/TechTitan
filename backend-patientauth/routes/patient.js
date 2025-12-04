const express = require('express');
const authMiddleware = require('../middleware/auth');
const patientController = require('../controllers/patientController');

const router = express.Router();

// All routes below require authentication
router.use(authMiddleware);

// Profile
router.get('/profile', patientController.getProfile);
router.put('/profile', patientController.updateProfile);

// Vitals
router.post('/vitals', patientController.createVitals);
router.put('/vitals/:id', patientController.updateVitals);
router.delete('/vitals/:id', patientController.deleteVitals);
router.get('/vitals/history', patientController.getVitalsHistory);

// Goals
router.post('/goals', patientController.setGoals);
router.get('/goals', patientController.getGoals);

// Reminders
router.post('/reminders', patientController.createReminder);
router.get('/reminders', patientController.getReminders);

// Emergency contact
router.get('/emergency-contact', patientController.getEmergencyContact);
router.post('/emergency-contact', patientController.setEmergencyContact);

module.exports = router;


