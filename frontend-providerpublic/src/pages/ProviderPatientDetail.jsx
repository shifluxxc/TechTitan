import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const API_BASE = import.meta.env.VITE_PROVIDER_API_BASE || 'http://localhost:5001';

const getAuthHeaders = () => {
  const token = localStorage.getItem('provider_jwt');
  return {
    'Content-Type': 'application/json',
    Authorization: token ? `Bearer ${token}` : '',
  };
};

const ProviderPatientDetail = () => {
  const { id } = useParams();
  const [vitals, setVitals] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loadingVitals, setLoadingVitals] = useState(true);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [error, setError] = useState('');
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const fetchVitals = async () => {
    setLoadingVitals(true);
    try {
      const res = await fetch(`${API_BASE}/provider/patients/${id}/vitals`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to load vitals');
      }
      const data = await res.json();
      setVitals(data.vitals || []);
    } catch (err) {
      setError(err.message || 'Unexpected error loading vitals');
    } finally {
      setLoadingVitals(false);
    }
  };

  const fetchNotes = async () => {
    setLoadingNotes(true);
    try {
      const res = await fetch(`${API_BASE}/provider/patients/${id}/notes`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to load notes');
      }
      const data = await res.json();
      setNotes(data.notes || []);
    } catch (err) {
      setError(err.message || 'Unexpected error loading notes');
    } finally {
      setLoadingNotes(false);
    }
  };

  useEffect(() => {
    fetchVitals();
    fetchNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const chartData = vitals
    .slice()
    .reverse()
    .map((v) => ({
      date: new Date(v.recordedAt).toLocaleDateString(),
      systolicBP: v.systolicBP,
      diastolicBP: v.diastolicBP,
      heartRate: v.heartRate,
    }));

  const submitNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSavingNote(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/provider/patients/${id}/notes`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ note: noteText.trim() }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to save note');
      }
      setNoteText('');
      await fetchNotes();
    } catch (err) {
      setError(err.message || 'Unexpected error saving note');
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className="provider-root">
      <aside className="provider-sidebar">
        <div className="provider-brand">
          <span className="provider-logo-dot" />
          <div>
            <div className="provider-brand-title">Wellness Provider</div>
            <div className="provider-brand-subtitle">Clinical console</div>
          </div>
        </div>
        <nav className="provider-nav">
          <button
            type="button"
            className="provider-nav-link"
            onClick={() => (window.location.href = '/provider/dashboard')}
          >
            Dashboard
          </button>
          <button
            type="button"
            className="provider-nav-link"
            onClick={() => (window.location.href = '/provider/patients')}
          >
            Patients
          </button>
        </nav>
        <div className="provider-sidebar-footer">
          Review vitals in context and document key clinical impressions.
        </div>
      </aside>

      <main className="provider-main">
        <header className="provider-header">
          <div>
            <h1 className="provider-title">Patient detail</h1>
            <p className="provider-subtitle">
              Read-only view of vitals with a notes trail. For emergencies, use your primary EHR.
            </p>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        <section className="provider-lower">
          <div className="provider-panel">
            <h2 className="provider-panel-title">Vitals trend</h2>
            <p className="provider-panel-subtitle">
              Last recorded blood pressure and heart rate entries (max 365).
            </p>
            <div style={{ width: '100%', height: 280 }}>
              {loadingVitals ? (
                <div className="layout-centered">
                  <span className="spinner" />
                </div>
              ) : chartData.length === 0 ? (
                <div className="layout-centered">
                  <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>
                    No vitals available for this patient yet.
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

          <div className="provider-panel">
            <h2 className="provider-panel-title">Clinical notes</h2>
            <p className="provider-panel-subtitle">
              Short notes to capture trends, hypotheses, and next steps. This is not a full EHR.
            </p>

            <form className="provider-notes-form" onSubmit={submitNote}>
              <textarea
                className="input provider-notes-textarea"
                rows="3"
                placeholder="e.g. BP trending upward over last 2 weeks, consider medication adjustment..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
              />
              <div className="provider-notes-actions">
                <button type="submit" className="btn-primary" disabled={savingNote || !noteText.trim()}>
                  {savingNote ? <span className="spinner" /> : 'Add note'}
                </button>
              </div>
            </form>

            <div className="provider-notes-list">
              {loadingNotes ? (
                <div className="layout-centered">
                  <span className="spinner" />
                </div>
              ) : notes.length === 0 ? (
                <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>
                  No notes recorded yet. Use this space to capture important observations.
                </p>
              ) : (
                notes.map((n) => (
                  <article key={n.id} className="provider-note-item">
                    <div className="provider-note-header">
                      <span className="provider-note-author">
                        {n.provider?.name || 'Provider'}
                      </span>
                      <span className="provider-note-time">
                        {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="provider-note-body">{n.note}</p>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ProviderPatientDetail;


