import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_PATIENT_API_BASE || 'http://localhost:5000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('patient_jwt');
  return {
    'Content-Type': 'application/json',
    Authorization: token ? `Bearer ${token}` : '',
  };
};

const emptyReminder = {
  type: 'water',
  label: '',
  timeOfDay: '',
  daysOfWeek: [],
};

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const PatientReminders = () => {
  const [reminders, setReminders] = useState([]);
  const [form, setForm] = useState(emptyReminder);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchReminders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/patient/reminders`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to load reminders');
      }
      const data = await res.json();
      setReminders(data.reminders || []);
    } catch (err) {
      setError(err.message || 'Unexpected error loading reminders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleDay = (day) => {
    setForm((prev) => {
      const exists = prev.daysOfWeek.includes(day);
      return {
        ...prev,
        daysOfWeek: exists
          ? prev.daysOfWeek.filter((d) => d !== day)
          : [...prev.daysOfWeek, day],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.label || !form.timeOfDay) {
      setError('Label and time of day are required.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/patient/reminders`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...form,
          daysOfWeek: form.daysOfWeek,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to create reminder');
      }
      setForm(emptyReminder);
      await fetchReminders();
    } catch (err) {
      setError(err.message || 'Unexpected error saving reminder');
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
          <button className="sidebar-link sidebar-link-active">Reminders</button>
          <button className="sidebar-link">Profile</button>
        </nav>
        <div className="sidebar-footer">Medication and water nudges tailored to your day</div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Reminders</h1>
            <p className="dashboard-subtitle">
              Set up simple nudges for medication, hydration, or movement. Times are stored server-side.
            </p>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        <section className="panel">
          <h2 className="panel-title">Create reminder</h2>
          <p className="panel-subtitle">
            These are planning tools only. For urgent symptoms, call emergency services rather than relying on reminders.
          </p>
          <form className="vitals-form" onSubmit={handleSubmit}>
            <div className="vitals-row">
              <label className="field">
                <span className="field-label">Type</span>
                <select
                  className="input"
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                >
                  <option value="water">Water</option>
                  <option value="medication">Medication</option>
                  <option value="activity">Activity</option>
                  <option value="custom">Custom</option>
                </select>
              </label>
              <label className="field" style={{ flex: 2 }}>
                <span className="field-label">Label</span>
                <input
                  className="input"
                  type="text"
                  name="label"
                  value={form.label}
                  onChange={handleChange}
                  placeholder="e.g. Morning blood pressure tablet"
                />
              </label>
              <label className="field">
                <span className="field-label">Time of day</span>
                <input
                  className="input"
                  type="time"
                  name="timeOfDay"
                  value={form.timeOfDay}
                  onChange={handleChange}
                />
              </label>
            </div>
            <div className="vitals-row">
              <div className="field">
                <span className="field-label">Days of week</span>
                <div className="days-grid">
                  {WEEK_DAYS.map((d) => {
                    const active = form.daysOfWeek.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        className={`chip-button ${active ? 'chip-active' : ''}`}
                        onClick={() => toggleDay(d)}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? <span className="spinner" /> : 'Save reminder'}
            </button>
          </form>
        </section>

        <section className="panel">
          <h2 className="panel-title">Existing reminders</h2>
          <p className="panel-subtitle">
            These entries represent your preferences only; alerts depend on the device/app you use.
          </p>
          {loading ? (
            <div className="layout-centered">
              <span className="spinner" />
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Label</th>
                    <th>Time</th>
                    <th>Days</th>
                  </tr>
                </thead>
                <tbody>
                  {reminders.length === 0 && (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', padding: '0.8rem' }}>
                        No reminders created yet.
                      </td>
                    </tr>
                  )}
                  {reminders.map((r) => (
                    <tr key={r._id}>
                      <td>{r.type}</td>
                      <td>{r.label}</td>
                      <td>{r.timeOfDay}</td>
                      <td>{(r.daysOfWeek || []).join(', ') || 'All days'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default PatientReminders;


