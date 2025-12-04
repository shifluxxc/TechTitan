import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_PROVIDER_API_BASE || 'http://localhost:5001';

const PublicHealthInfo = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInfo = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_BASE}/public/info`);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message || 'Failed to load health information');
        }
        const data = await res.json();
        setItems(data.advisories || []);
      } catch (err) {
        setError(err.message || 'Unexpected error loading information');
      } finally {
        setLoading(false);
      }
    };

    fetchInfo();
  }, []);

  return (
    <div className="public-root">
      <header className="public-header">
        <div>
          <h1 className="public-title">Everyday wellness guidance</h1>
          <p className="public-subtitle">
            Evidence-informed tips for movement, sleep, and hydration. This content is for education only
            and does not replace advice from your clinician.
          </p>
        </div>
        <nav className="public-nav">
          <a href="/info/health" className="public-nav-link public-nav-link-active">
            Health tips
          </a>
          <a href="/info/facilities" className="public-nav-link">
            Nearby facilities
          </a>
        </nav>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <main className="public-main">
        {loading ? (
          <div className="layout-centered">
            <span className="spinner" />
          </div>
        ) : (
          <div className="public-grid">
            {items.map((a) => (
              <article key={a.id} className="public-card">
                <h2 className="public-card-title">{a.title}</h2>
                <p className="public-card-summary">{a.summary}</p>
                <p className="public-card-detail">{a.detail}</p>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default PublicHealthInfo;


