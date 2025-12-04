import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const API_BASE = import.meta.env.VITE_PATIENT_API_BASE || 'http://localhost:5000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('patient_jwt');
  return {
    'Content-Type': 'application/json',
    Authorization: token ? `Bearer ${token}` : '',
  };
};

const emptyForm = {
  systolicBP: '',
  diastolicBP: '',
  heartRate: '',
  spo2: '',
  weight: '',
  notes: '',
};

const PatientVitals = () => {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState(emptyForm);

  const fetchHistory = async () => {
    setLoadingHistory(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/patient/vitals/history`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to load vitals history');
      }
      const data = await res.json();
      setHistory(data.history || []);
    } catch (err) {
      setError(err.message || 'Unexpected error loading history');
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.systolicBP && !form.diastolicBP && !form.heartRate && !form.spo2 && !form.weight) {
      setError('Please fill at least one vital value.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        systolicBP: form.systolicBP ? Number(form.systolicBP) : undefined,
        diastolicBP: form.diastolicBP ? Number(form.diastolicBP) : undefined,
        heartRate: form.heartRate ? Number(form.heartRate) : undefined,
        spo2: form.spo2 ? Number(form.spo2) : undefined,
        weight: form.weight ? Number(form.weight) : undefined,
      };

      const res = await fetch(`${API_BASE}/patient/vitals`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to save vitals');
      }

      setForm(emptyForm);
      await fetchHistory();
    } catch (err) {
      setError(err.message || 'Unexpected error while saving');
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (entry) => {
    setEditing(entry);
    setEditForm({
      systolicBP: entry.systolicBP ?? '',
      diastolicBP: entry.diastolicBP ?? '',
      heartRate: entry.heartRate ?? '',
      spo2: entry.spo2 ?? '',
      weight: entry.weight ?? '',
      notes: entry.notes ?? '',
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setError('');
    try {
      const payload = {
        ...editForm,
        systolicBP: editForm.systolicBP ? Number(editForm.systolicBP) : undefined,
        diastolicBP: editForm.diastolicBP ? Number(editForm.diastolicBP) : undefined,
        heartRate: editForm.heartRate ? Number(editForm.heartRate) : undefined,
        spo2: editForm.spo2 ? Number(editForm.spo2) : undefined,
        weight: editForm.weight ? Number(editForm.weight) : undefined,
      };
      const res = await fetch(`${API_BASE}/patient/vitals/${editing._id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to update entry');
      }
      setEditing(null);
      await fetchHistory();
    } catch (err) {
      setError(err.message || 'Unexpected error while updating');
    }
  };

  const deleteEntry = async (entry) => {
    // light UX; real app should confirm in a modal
    if (!window.confirm('Delete this vitals entry?')) return;
    setError('');
    try {
      const res = await fetch(`${API_BASE}/patient/vitals/${entry._id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to delete entry');
      }
      await fetchHistory();
    } catch (err) {
      setError(err.message || 'Unexpected error while deleting');
    }
  };

  const chartData = history
    .slice()
    .reverse()
    .map((h) => ({
      date: new Date(h.recordedAt).toLocaleDateString(),
      systolicBP: h.systolicBP,
      diastolicBP: h.diastolicBP,
      heartRate: h.heartRate,
    }));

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
          <button className="sidebar-link sidebar-link-active">Vitals</button>
          <button className="sidebar-link">Goals</button>
          <button className="sidebar-link">Reminders</button>
          <button className="sidebar-link">Profile</button>
        </nav>
        <div className="sidebar-footer">Vitals history is stored securely per user</div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Vitals</h1>
            <p className="dashboard-subtitle">
              Log key vitals like blood pressure and heart rate to help you and your care team spot trends early.
            </p>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        <section className="panel">
          <h2 className="panel-title">Add vitals</h2>
          <p className="panel-subtitle">Record a new entry for today or after a measurement.</p>
          <form className="vitals-form" onSubmit={handleSubmit}>
            <div className="vitals-row">
              <label className="field">
                <span className="field-label">Systolic BP (mmHg)</span>
                <input
                  className="input"
                  type="number"
                  name="systolicBP"
                  value={form.systolicBP}
                  onChange={handleChange}
                  min="50"
                  max="250"
                />
              </label>
              <label className="field">
                <span className="field-label">Diastolic BP (mmHg)</span>
                <input
                  className="input"
                  type="number"
                  name="diastolicBP"
                  value={form.diastolicBP}
                  onChange={handleChange}
                  min="30"
                  max="150"
                />
              </label>
              <label className="field">
                <span className="field-label">Heart rate (bpm)</span>
                <input
                  className="input"
                  type="number"
                  name="heartRate"
                  value={form.heartRate}
                  onChange={handleChange}
                  min="30"
                  max="220"
                />
              </label>
            </div>
            <div className="vitals-row">
              <label className="field">
                <span className="field-label">SpO₂ (%)</span>
                <input
                  className="input"
                  type="number"
                  name="spo2"
                  value={form.spo2}
                  onChange={handleChange}
                  min="60"
                  max="100"
                />
              </label>
              <label className="field">
                <span className="field-label">Weight (kg)</span>
                <input
                  className="input"
                  type="number"
                  name="weight"
                  value={form.weight}
                  onChange={handleChange}
                  min="10"
                  max="400"
                />
              </label>
              <label className="field" style={{ flex: 2 }}>
                <span className="field-label">Notes</span>
                <input
                  className="input"
                  type="text"
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="e.g. Morning reading after medication"
                />
              </label>
            </div>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? <span className="spinner" /> : 'Save vitals'}
            </button>
          </form>
        </section>

        <section className="dashboard-lower">
          <div className="panel">
            <h2 className="panel-title">History</h2>
            <p className="panel-subtitle">
              Recent vitals entries. Use this together with your clinician for interpretation.
            </p>
            {loadingHistory ? (
              <div className="layout-centered">
                <span className="spinner" />
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>BP (mmHg)</th>
                      <th>HR (bpm)</th>
                      <th>SpO₂ (%)</th>
                      <th>Weight (kg)</th>
                      <th>Notes</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {history.length === 0 && (
                      <tr>
                        <td colSpan="7" style={{ textAlign: 'center', padding: '0.8rem' }}>
                          No vitals recorded yet.
                        </td>
                      </tr>
                    )}
                    {history.map((h) => (
                      <tr key={h._id}>
                        <td>{new Date(h.recordedAt).toLocaleString()}</td>
                        <td>
                          {h.systolicBP && h.diastolicBP
                            ? `${h.systolicBP}/${h.diastolicBP}`
                            : '—'}
                        </td>
                        <td>{h.heartRate ?? '—'}</td>
                        <td>{h.spo2 ?? '—'}</td>
                        <td>{h.weight ?? '—'}</td>
                        <td>{h.notes || '—'}</td>
                        <td>
                          <button
                            type="button"
                            className="chip-button"
                            onClick={() => openEdit(h)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="chip-button chip-danger"
                            onClick={() => deleteEntry(h)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="panel">
            <h2 className="panel-title">Trend chart</h2>
            <p className="panel-subtitle">Line chart of recent blood pressure and heart rate.</p>
            <div style={{ width: '100%', height: 260 }}>
              {chartData.length === 0 ? (
                <div className="layout-centered">
                  <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>
                    Add a few vitals entries to see the chart.
                  </span>
                </div>
              ) : (
                <ResponsiveContainer>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="date" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#020617', border: '1px solid #374151' }}
                      labelStyle={{ color: '#e5e7eb' }}
                    />
                    <Line type="monotone" dataKey="systolicBP" stroke="#22c55e" dot={false} />
                    <Line type="monotone" dataKey="diastolicBP" stroke="#4ade80" dot={false} />
                    <Line type="monotone" dataKey="heartRate" stroke="#60a5fa" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </section>

        {editing && (
          <div className="modal-backdrop" onClick={() => setEditing(null)}>
            <div
              className="modal"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              <h2 className="panel-title">Edit vitals entry</h2>
              <p className="panel-subtitle">
                Adjust values if you entered something incorrectly. Changes are logged.
              </p>
              <form className="vitals-form" onSubmit={submitEdit}>
                <div className="vitals-row">
                  <label className="field">
                    <span className="field-label">Systolic BP (mmHg)</span>
                    <input
                      className="input"
                      type="number"
                      name="systolicBP"
                      value={editForm.systolicBP}
                      onChange={handleEditChange}
                    />
                  </label>
                  <label className="field">
                    <span className="field-label">Diastolic BP (mmHg)</span>
                    <input
                      className="input"
                      type="number"
                      name="diastolicBP"
                      value={editForm.diastolicBP}
                      onChange={handleEditChange}
                    />
                  </label>
                  <label className="field">
                    <span className="field-label">Heart rate (bpm)</span>
                    <input
                      className="input"
                      type="number"
                      name="heartRate"
                      value={editForm.heartRate}
                      onChange={handleEditChange}
                    />
                  </label>
                </div>
                <div className="vitals-row">
                  <label className="field">
                    <span className="field-label">SpO₂ (%)</span>
                    <input
                      className="input"
                      type="number"
                      name="spo2"
                      value={editForm.spo2}
                      onChange={handleEditChange}
                    />
                  </label>
                  <label className="field">
                    <span className="field-label">Weight (kg)</span>
                    <input
                      className="input"
                      type="number"
                      name="weight"
                      value={editForm.weight}
                      onChange={handleEditChange}
                    />
                  </label>
                </div>
                <label className="field">
                  <span className="field-label">Notes</span>
                  <input
                    className="input"
                    type="text"
                    name="notes"
                    value={editForm.notes}
                    onChange={handleEditChange}
                  />
                </label>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="chip-button"
                    onClick={() => setEditing(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Save changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default PatientVitals;


