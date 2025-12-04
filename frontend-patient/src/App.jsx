import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PatientLogin from './pages/PatientLogin';
import PatientDashboard from './pages/PatientDashboard';
import PatientVitals from './pages/PatientVitals';
import PatientGoals from './pages/PatientGoals';
import PatientReminders from './pages/PatientReminders';
import PatientProfile from './pages/PatientProfile';
import PatientEmergencyContact from './pages/PatientEmergencyContact';

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/patient/login" replace />} />
      <Route path="/patient/login" element={<PatientLogin />} />
      <Route path="/patient/dashboard" element={<PatientDashboard />} />
      <Route path="/patient/vitals" element={<PatientVitals />} />
      <Route path="/patient/goals" element={<PatientGoals />} />
      <Route path="/patient/reminders" element={<PatientReminders />} />
      <Route path="/patient/profile" element={<PatientProfile />} />
      <Route path="/patient/emergency-contact" element={<PatientEmergencyContact />} />
    </Routes>
  );
};

export default App;


