import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_PROVIDER_API_BASE || 'http://localhost:5001';

const PublicFacilities = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFacilities = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_BASE}/public/facilities`);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message || 'Failed to load facilities');
        }
        const data = await res.json();
        setItems(data.facilities || []);
      } catch (err) {
        setError(err.message || 'Unexpected error loading facilities');
      } finally {
        setLoading(false);
      }
    };

    fetchFacilities();
  }, []);

  return (
    <div className="public-root">
      <header className="public-header">
        <div>
          <h1 className="public-title">Clinics & vaccination centers</h1>
          <p className="public-subtitle">
            Locations are for demonstration only. For urgent care, call local emergency services or your
            usual provider.
          </p>
        </div>
        <nav className="public-nav">
          <a href="/info/health" className="public-nav-link">
            Health tips
          </a>
          <a href="/info/facilities" className="public-nav-link public-nav-link-active">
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
          <div className="public-list">
            {items.map((f) => (
              <article key={f.id} className="public-facility">
                <div>
                  <div className="public-facility-name">{f.name}</div>
                  <div className="public-facility-type">{f.type}</div>
                  <div className="public-facility-address">{f.address}</div>
                </div>
                {f.mapLink && (
                  <a
                    href={f.mapLink}
                    target="_blank"
                    rel="noreferrer"
                    className="public-facility-link"
                  >
                    View on map
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default PublicFacilities;


