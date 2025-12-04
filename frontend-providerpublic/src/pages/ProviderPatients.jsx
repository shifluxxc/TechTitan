import React, { useEffect, useMemo, useState } from 'react';

const API_BASE = import.meta.env.VITE_PROVIDER_API_BASE || 'http://localhost:5001';

const getAuthHeaders = () => {
  const token = localStorage.getItem('provider_jwt');
  return {
    'Content-Type': 'application/json',
    Authorization: token ? `Bearer ${token}` : '',
  };
};

const ProviderPatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');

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

  const filtered = useMemo(() => {
    return patients.filter((p) => {
      if (riskFilter !== 'All' && p.riskLevel !== riskFilter) return false;
      if (search && !p.name?.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [patients, riskFilter, search]);

  const formatDate = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString();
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
            className="provider-nav-link provider-nav-link-active"
          >
            Patients
          </button>
        </nav>
        <div className="provider-sidebar-footer">
          Use search & filters to quickly surface the right patient in clinic.
        </div>
      </aside>

      <main className="provider-main">
        <header className="provider-header">
          <div>
            <h1 className="provider-title">Patients</h1>
            <p className="provider-subtitle">
              Search and filter the patients assigned to you. Only minimal read-only data is shown.
            </p>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        <section className="provider-panel">
          <div className="provider-toolbar">
            <input
              className="input provider-search"
              type="text"
              placeholder="Search by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="input provider-select"
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
            >
              <option value="All">All risk levels</option>
              <option value="High">High risk only</option>
              <option value="Moderate">Moderate risk</option>
              <option value="Low">Low risk</option>
            </select>
          </div>

          {loading ? (
            <div className="layout-centered">
              <span className="spinner" />
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Risk level</th>
                    <th>Last visit</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', padding: '0.8rem' }}>
                        No patients matched your criteria.
                      </td>
                    </tr>
                  )}
                  {filtered.map((p) => (
                    <tr
                      key={p.id}
                      className="provider-row-clickable"
                      onClick={() => (window.location.href = `/provider/patients/${p.id}`)}
                    >
                      <td>{p.name}</td>
                      <td>{p.age ?? '—'}</td>
                      <td>
                        <span
                          className={
                            p.riskLevel === 'High'
                              ? 'provider-chip provider-chip-high'
                              : p.riskLevel === 'Moderate'
                              ? 'provider-chip provider-chip-med'
                              : 'provider-chip provider-chip-low'
                          }
                        >
                          {p.riskLevel}
                        </span>
                      </td>
                      <td>{formatDate(p.lastVisitDate)}</td>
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

export default ProviderPatients;


