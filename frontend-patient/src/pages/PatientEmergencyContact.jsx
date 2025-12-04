import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_PATIENT_API_BASE || 'http://localhost:5000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('patient_jwt');
  return {
    'Content-Type': 'application/json',
    Authorization: token ? `Bearer ${token}` : '',
  };
};

const PatientEmergencyContact = () => {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    relation: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchContact = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/patient/emergency-contact`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to load emergency contact');
      }
      const data = await res.json();
      if (data.contact) {
        setForm({
          name: data.contact.name || '',
          phone: data.contact.phone || '',
          relation: data.contact.relation || '',
        });
      }
    } catch (err) {
      setError(err.message || 'Unexpected error loading emergency contact');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContact();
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
      const res = await fetch(`${API_BASE}/patient/emergency-contact`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to save emergency contact');
      }
      setSuccess('Emergency contact saved.');
    } catch (err) {
      setError(err.message || 'Unexpected error saving emergency contact');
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
          <button className="sidebar-link" onClick={() => (window.location.href = '/patient/profile')}>
            Profile
          </button>
        </nav>
        <div className="sidebar-footer">For life-threatening emergencies, dial local emergency services</div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Emergency contact</h1>
            <p className="dashboard-subtitle">
              Store a single trusted contact that your care team can reference during a crisis.
            </p>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}
        {success && <div className="alert-item alert-ok">{success}</div>}

        <section className="panel">
          <h2 className="panel-title">Primary contact</h2>
          <p className="panel-subtitle">
            This does not place calls or messages automatically; it is for documentation only.
          </p>
          {loading ? (
            <div className="layout-centered">
              <span className="spinner" />
            </div>
          ) : (
            <form className="vitals-form" onSubmit={handleSubmit}>
              <div className="vitals-row">
                <label className="field">
                  <span className="field-label">Name</span>
                  <input
                    className="input"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                  />
                </label>
                <label className="field">
                  <span className="field-label">Phone</span>
                  <input
                    className="input"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+1 555 123 4567"
                  />
                </label>
                <label className="field">
                  <span className="field-label">Relation</span>
                  <input
                    className="input"
                    type="text"
                    name="relation"
                    value={form.relation}
                    onChange={handleChange}
                    placeholder="e.g. Spouse, Parent, Friend"
                  />
                </label>
              </div>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? <span className="spinner" /> : 'Save emergency contact'}
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
};

export default PatientEmergencyContact;


