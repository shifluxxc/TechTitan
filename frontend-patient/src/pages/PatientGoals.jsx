import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_PATIENT_API_BASE || 'http://localhost:5000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('patient_jwt');
  return {
    'Content-Type': 'application/json',
    Authorization: token ? `Bearer ${token}` : '',
  };
};

const PatientGoals = () => {
  const [goals, setGoals] = useState({
    targetSteps: 10000,
    targetSleepHours: 8,
    targetWaterIntakeLiters: 2.5,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchGoals = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/patient/goals`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to load goals');
      }
      const data = await res.json();
      if (data.goals) setGoals(data.goals);
    } catch (err) {
      setError(err.message || 'Unexpected error loading goals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setGoals((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const payload = {
        targetSteps: Number(goals.targetSteps),
        targetSleepHours: Number(goals.targetSleepHours),
        targetWaterIntakeLiters: Number(goals.targetWaterIntakeLiters),
      };
      const res = await fetch(`${API_BASE}/patient/goals`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to save goals');
      }
      setSuccess('Goals updated.');
    } catch (err) {
      setError(err.message || 'Unexpected error saving goals');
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
          <button className="sidebar-link sidebar-link-active">Goals</button>
          <button className="sidebar-link" onClick={() => (window.location.href = '/patient/reminders')}>
            Reminders
          </button>
          <button className="sidebar-link">Profile</button>
        </nav>
        <div className="sidebar-footer">Targets stay on device & backend per user account</div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Health goals</h1>
            <p className="dashboard-subtitle">
              Set realistic activity, sleep, and hydration targets to guide your daily decisions.
            </p>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}
        {success && <div className="alert-item alert-ok">{success}</div>}

        <section className="panel">
          <h2 className="panel-title">Daily targets</h2>
          <p className="panel-subtitle">
            You can adjust these at any time. Discuss with your provider for personalized guidance.
          </p>
          {loading ? (
            <div className="layout-centered">
              <span className="spinner" />
            </div>
          ) : (
            <form className="vitals-form" onSubmit={handleSubmit}>
              <div className="vitals-row">
                <label className="field">
                  <span className="field-label">Target steps per day</span>
                  <input
                    className="input"
                    type="number"
                    name="targetSteps"
                    value={goals.targetSteps}
                    onChange={handleChange}
                    min="1000"
                    max="30000"
                  />
                </label>
                <label className="field">
                  <span className="field-label">Sleep (hours per night)</span>
                  <input
                    className="input"
                    type="number"
                    name="targetSleepHours"
                    value={goals.targetSleepHours}
                    onChange={handleChange}
                    step="0.5"
                    min="4"
                    max="12"
                  />
                </label>
                <label className="field">
                  <span className="field-label">Water (liters per day)</span>
                  <input
                    className="input"
                    type="number"
                    name="targetWaterIntakeLiters"
                    value={goals.targetWaterIntakeLiters}
                    onChange={handleChange}
                    step="0.1"
                    min="0.5"
                    max="6"
                  />
                </label>
              </div>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? <span className="spinner" /> : 'Save goals'}
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
};

export default PatientGoals;


