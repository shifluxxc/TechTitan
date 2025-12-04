import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_PATIENT_API_BASE || 'http://localhost:5000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('patient_jwt');
  return {
    'Content-Type': 'application/json',
    Authorization: token ? `Bearer ${token}` : '',
  };
};

const PatientProfile = () => {
  const [form, setForm] = useState({
    name: '',
    age: '',
    medicalConditions: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/patient/profile`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to load profile');
      }
      const data = await res.json();
      if (data.profile) {
        setForm({
          name: data.profile.name || '',
          age: data.profile.age || '',
          medicalConditions: data.profile.medicalConditions || '',
        });
      }
    } catch (err) {
      setError(err.message || 'Unexpected error loading profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        age: form.age ? Number(form.age) : undefined,
        medicalConditions: form.medicalConditions,
      };
      const res = await fetch(`${API_BASE}/patient/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to update profile');
      }
      setSuccess('Profile updated.');
    } catch (err) {
      setError(err.message || 'Unexpected error saving profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dashboard-root">
      <aside className="sidebar">
        <div className="sidebar-header">
          <span className="sidebar-logo-dot" />
          <span className="sidebar-title">Wellness Patient</span>
        </div>
        <nav className="sidebar-nav">
          <button className="sidebar-link" onClick={() => (window.location.href = '/patient/dashboard')}>
            Dashboard
          </button>
          <button className="sidebar-link" onClick={() => (window.location.href = '/patient/vitals')}>
            Vitals
          </button>
          <button className="sidebar-link" onClick={() => (window.location.href = '/patient/goals')}>
            Goals
          </button>
          <button className="sidebar-link" onClick={() => (window.location.href = '/patient/reminders')}>
            Reminders
          </button>
          <button className="sidebar-link sidebar-link-active">Profile</button>
        </nav>
        <div className="sidebar-footer">Keep details current to help your care team support you</div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Profile</h1>
            <p className="dashboard-subtitle">
              Manage your basic details and medical background. For emergencies, use the dedicated contact page.
            </p>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}
        {success && <div className="alert-item alert-ok">{success}</div>}

        <section className="panel">
          <h2 className="panel-title">Personal information</h2>
          <p className="panel-subtitle">
            Only essential fields are collected for this MVP to minimize unnecessary data exposure.
          </p>
          {loading ? (
            <div className="layout-centered">
              <span className="spinner" />
            </div>
          ) : (
            <form className="vitals-form" onSubmit={handleSubmit}>
              <div className="vitals-row">
                <label className="field">
                  <span className="field-label">Full name</span>
                  <input
                    className="input"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                  />
                </label>
                <label className="field">
                  <span className="field-label">Age</span>
                  <input
                    className="input"
                    type="number"
                    name="age"
                    value={form.age}
                    onChange={handleChange}
                    min="0"
                    max="120"
                  />
                </label>
              </div>
              <label className="field">
                <span className="field-label">Medical conditions / notes</span>
                <textarea
                  className="input"
                  name="medicalConditions"
                  value={form.medicalConditions}
                  onChange={handleChange}
                  rows="4"
                  placeholder="e.g. Hypertension, Type 2 Diabetes, known allergies..."
                />
              </label>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? <span className="spinner" /> : 'Save profile'}
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
};

export default PatientProfile;


