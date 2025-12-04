import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProviderLogin from './pages/ProviderLogin';
import ProviderDashboard from './pages/ProviderDashboard';
import ProviderPatients from './pages/ProviderPatients';
import ProviderPatientDetail from './pages/ProviderPatientDetail';
import PublicHealthInfo from './pages/PublicHealthInfo';
import PublicFacilities from './pages/PublicFacilities';

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/provider/login" replace />} />
      <Route path="/provider/login" element={<ProviderLogin />} />
      <Route path="/provider/dashboard" element={<ProviderDashboard />} />
      <Route path="/provider/patients" element={<ProviderPatients />} />
      <Route path="/provider/patients/:id" element={<ProviderPatientDetail />} />
      <Route path="/info/health" element={<PublicHealthInfo />} />
      <Route path="/info/facilities" element={<PublicFacilities />} />
    </Routes>
  );
};

export default App;


