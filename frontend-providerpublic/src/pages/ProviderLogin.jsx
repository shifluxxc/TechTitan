import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_PROVIDER_API_BASE || 'http://localhost:5000';

const ProviderLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Email and password are required.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Login failed');
      }

      const data = await res.json();

      if (data?.user?.role !== 'provider') {
        throw new Error('You are not authorized as a provider.');
      }

      localStorage.setItem('provider_jwt', data.token);
      localStorage.setItem('provider_user', JSON.stringify(data.user));

      navigate('/provider/dashboard');
    } catch (err) {
      setError(err.message || 'Unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Provider Portal</h1>
        <p className="auth-subtitle">Secure access for verified healthcare providers</p>
        <form onSubmit={handleSubmit} className="auth-form">
          <label className="field">
            <span className="field-label">Work Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="doctor@exampleclinic.com"
              className="input"
            />
          </label>

          <label className="field">
            <span className="field-label">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input"
            />
          </label>

          {error && <div className="error-banner">{error}</div>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Login as Provider'}
          </button>
        </form>
        <p className="auth-footer-text">
          Access restricted to authorized healthcare professionals. Contact admin for onboarding.
        </p>
      </div>
    </div>
  );
};

export default ProviderLogin;


