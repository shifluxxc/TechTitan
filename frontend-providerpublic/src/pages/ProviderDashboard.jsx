import React, { useEffect, useMemo, useState } from 'react';

const API_BASE = import.meta.env.VITE_PROVIDER_API_BASE || 'http://localhost:5001';

const getAuthHeaders = () => {
  const token = localStorage.getItem('provider_jwt');
  return {
    'Content-Type': 'application/json',
    Authorization: token ? `Bearer ${token}` : '',
  };
};

const ProviderDashboard = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPatients = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/provider/patients`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to load patients');
      }
      const data = await res.json();
      setPatients(data.patients || []);
    } catch (err) {
      setError(err.message || 'Unexpected error loading patients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const stats = useMemo(() => {
    const total = patients.length;
    const highRisk = patients.filter((p) => p.riskLevel === 'High').length;

    const upcoming = patients
      .slice(0, 5)
      .map((p, idx) => ({
        id: p.id,
        name: p.name,
        reason: p.riskLevel === 'High' ? 'Hypertension follow-up' : 'Routine wellness check',
        time: `${9 + idx}:00`,
      }));

    return { total, highRisk, upcoming };
  }, [patients]);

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
            className="provider-nav-link provider-nav-link-active"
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
          Designed for clinical use. Do not expose PHI on shared screens.
        </div>
      </aside>

      <main className="provider-main">
        <header className="provider-header">
          <div>
            <h1 className="provider-title">Today&apos;s Overview</h1>
            <p className="provider-subtitle">
              Snapshot of your active patient panel and upcoming consultations.
            </p>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        <section className="provider-kpi-grid">
          <article className="provider-kpi-card">
            <div className="provider-kpi-label">Total patients</div>
            <div className="provider-kpi-value">{stats.total}</div>
            <div className="provider-kpi-meta">Panel size linked to your account</div>
          </article>
          <article className="provider-kpi-card">
            <div className="provider-kpi-label">High risk patients</div>
            <div className="provider-kpi-value provider-kpi-value-alert">
              {stats.highRisk}
            </div>
            <div className="provider-kpi-meta">
              Based on latest vitals (BP, HR). Refine thresholds in future iterations.
            </div>
          </article>
          <article className="provider-kpi-card">
            <div className="provider-kpi-label">Today&apos;s consultations</div>
            <div className="provider-kpi-value">
              {Math.max(stats.upcoming.length, 3)}
            </div>
            <div className="provider-kpi-meta">Mock schedule for demo purposes</div>
          </article>
        </section>

        <section className="provider-lower">
          <div className="provider-panel">
            <h2 className="provider-panel-title">Next consultations</h2>
            <p className="provider-panel-subtitle">
              Upcoming sessions with at-risk or recently active patients.
            </p>
            {loading ? (
              <div className="layout-centered">
                <span className="spinner" />
              </div>
            ) : (
              <ul className="provider-list">
                {stats.upcoming.length === 0 && (
                  <li className="provider-list-item">
                    No consultations scheduled. This list is mocked for demo.
                  </li>
                )}
                {stats.upcoming.map((c) => (
                  <li key={c.id} className="provider-list-item">
                    <div>
                      <div className="provider-list-primary">{c.name}</div>
                      <div className="provider-list-secondary">{c.reason}</div>
                    </div>
                    <div className="provider-list-meta">{c.time}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="provider-panel">
            <h2 className="provider-panel-title">Risk distribution</h2>
            <p className="provider-panel-subtitle">
              Quick view of your panel by risk status. Replace with full charting in a later phase.
            </p>
            <div className="provider-risk-grid">
              <div className="provider-risk-pill provider-risk-pill-high">
                High risk: {stats.highRisk}
              </div>
              <div className="provider-risk-pill provider-risk-pill-low">
                Other: {Math.max(stats.total - stats.highRisk, 0)}
              </div>
            </div>
            <p className="provider-panel-footnote">
              This dashboard uses read-only data; changes must be made in clinical systems of record.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ProviderDashboard;


