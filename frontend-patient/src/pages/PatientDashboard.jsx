import React, { useEffect, useState } from 'react';

const mockFetchDashboard = () =>
  new Promise((resolve) => {
    setTimeout(
      () =>
        resolve({
          stepsToday: 8234,
          sleepHours: 7.2,
          heartRate: 72,
          waterIntake: 1.8,
          progress: [
            { day: 'Mon', steps: 6200 },
            { day: 'Tue', steps: 9800 },
            { day: 'Wed', steps: 7500 },
            { day: 'Thu', steps: 8400 },
            { day: 'Fri', steps: 9100 },
          ],
        }),
      500
    );
  });

const PatientDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        // In a later commit this will call GET /patient/dashboard with auth header.
        const result = await mockFetchDashboard();
        if (mounted) setData(result);
      } catch (err) {
        if (mounted) setError('Failed to load dashboard data.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="dashboard-root">
      <aside className="sidebar">
        <div className="sidebar-header">
          <span className="sidebar-logo-dot" />
          <span className="sidebar-title">Wellness Patient</span>
        </div>
        <nav className="sidebar-nav">
          <button className="sidebar-link sidebar-link-active">Dashboard</button>
          <button className="sidebar-link">Vitals</button>
          <button className="sidebar-link">Goals</button>
          <button className="sidebar-link">Reminders</button>
          <button className="sidebar-link">Profile</button>
        </nav>
        <div className="sidebar-footer">MVP • Do not store real PHI</div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Today&apos;s Wellness Overview</h1>
            <p className="dashboard-subtitle">
              Track your daily activity, sleep, heart health and hydration in one secure place.
            </p>
          </div>
        </header>

        {loading && (
          <div className="layout-centered">
            <span className="spinner" />
          </div>
        )}

        {!loading && error && <div className="error-banner">{error}</div>}

        {!loading && data && (
          <>
            <section className="kpi-grid">
              <article className="kpi-card">
                <div className="kpi-label">Steps today</div>
                <div className="kpi-value">{data.stepsToday.toLocaleString()}</div>
                <div className="kpi-meta">Goal: 10,000 steps</div>
              </article>
              <article className="kpi-card">
                <div className="kpi-label">Sleep</div>
                <div className="kpi-value">{data.sleepHours} hrs</div>
                <div className="kpi-meta">Recommended: 7–9 hrs</div>
              </article>
              <article className="kpi-card">
                <div className="kpi-label">Resting heart rate</div>
                <div className="kpi-value">{data.heartRate} bpm</div>
                <div className="kpi-meta">Within typical range</div>
              </article>
              <article className="kpi-card">
                <div className="kpi-label">Water intake</div>
                <div className="kpi-value">{data.waterIntake} L</div>
                <div className="kpi-meta">Goal: 2.5 L</div>
              </article>
            </section>

            <section className="dashboard-lower">
              <div className="panel">
                <h2 className="panel-title">Weekly Steps Progress</h2>
                <p className="panel-subtitle">
                  This is a placeholder for a richer progress graph (e.g. Recharts line chart).
                </p>
                <div className="progress-graph-placeholder">
                  {data.progress.map((d) => (
                    <div key={d.day} className="progress-bar-row">
                      <span className="progress-label">{d.day}</span>
                      <div className="progress-bar-track">
                        <div
                          className="progress-bar-fill"
                          style={{ width: `${Math.min(100, (d.steps / 10000) * 100)}%` }}
                        />
                      </div>
                      <span className="progress-value">{d.steps.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="panel alerts-panel">
                <h2 className="panel-title">Wellness Alerts</h2>
                <ul className="alerts-list">
                  <li className="alert-item alert-ok">
                    Your activity and sleep look balanced today. Keep it up.
                  </li>
                  <li className="alert-item alert-info">
                    Drinking 0.7L more water will help you reach your hydration goal.
                  </li>
                  <li className="alert-item alert-neutral">
                    Remember to log your vitals if you notice any symptoms.
                  </li>
                </ul>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default PatientDashboard;


