import { useEffect, useState } from "react";
import { getDashboardData, getKenyaAdvice } from "../services/api";
import { useAuth } from "../state/AuthContext";
import { usePreferences } from "../state/PreferencesContext";

export default function DashboardPage() {
  const { region, month } = usePreferences();
  const { token } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError("");

    Promise.all([getDashboardData({ region, month, token }), getKenyaAdvice({ region, month, token })])
      .then(([dashboardPayload, advicePayload]) => {
        if (!isMounted) {
          return;
        }
        setDashboard(dashboardPayload);
        setAdvice(advicePayload);
      })
      .catch((caughtError) => {
        if (isMounted) {
          setError(caughtError.message);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [month, region, token]);

  if (loading || !dashboard || !advice) {
    if (loading) {
      return <section className="panel loading-panel">Loading dashboard widgets...</section>;
    }
    return (
      <section className="panel error-panel">
        {error || "Dashboard data unavailable. Confirm Flask API is running on http://127.0.0.1:5000."}
      </section>
    );
  }

  return (
    <>
      <section className="panel advisor-panel">
        <div className="panel-heading">
          <h3>Kenya Region Advisor</h3>
          <span className="chip chip-live">Live API</span>
        </div>
        <p className="panel-note">{advice.conditions}</p>
        <div className="advisor-grid">
          <article>
            <h4>Recommended Crops</h4>
            <div className="tag-list">
              {advice.crops.map((crop) => (
                <span key={crop}>{crop}</span>
              ))}
            </div>
          </article>
          <article>
            <h4>Pest Risks</h4>
            <div className="tag-list pest-tags">
              {advice.pests.map((pest) => (
                <span key={pest}>{pest}</span>
              ))}
            </div>
          </article>
          <article>
            <h4>Market Advice</h4>
            <p>{advice.marketAdvice}</p>
          </article>
        </div>
      </section>

      <section className="stats-grid">
        {dashboard.summary.map((stat, index) => (
          <article className={`stat-card tone-${stat.tone}`} key={stat.label} style={{ animationDelay: `${index * 70}ms` }}>
            <p className="small-label">{stat.label}</p>
            <h2>{stat.value}</h2>
            <p className="stat-delta">{stat.delta}</p>
          </article>
        ))}
      </section>

      <section className="modules-grid">
        {dashboard.modules.map((module, index) => (
          <article
            className={`module-card tone-${module.accent}`}
            key={module.title}
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <h3>{module.title}</h3>
            <p>{module.summary}</p>
            <div className="module-points">
              {module.points.map((point) => (
                <span key={point}>{point}</span>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="insights-layout">
        <article className="panel table-panel">
        <div className="panel-heading">
          <h3>Market Price Intelligence</h3>
          <span className="chip chip-live">Live API</span>
        </div>
          <table>
            <thead>
              <tr>
                <th>Crop</th>
                <th>Nairobi</th>
                <th>Kisumu</th>
                <th>Mombasa</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.marketRows.map((row) => (
                <tr key={row.crop}>
                  <td>{row.crop}</td>
                  <td>{row.nairobi}</td>
                  <td>{row.kisumu}</td>
                  <td>{row.mombasa}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>

        <article className="panel recommendations-panel">
          <div className="panel-heading">
            <h3>Recommended Crops This Season</h3>
            <span className="chip">Region smart</span>
          </div>
          <div className="tag-list">
            {dashboard.recommendations.map((crop) => (
              <span key={crop}>{crop}</span>
            ))}
          </div>
        </article>

        <article className="panel weather-panel">
          <div className="panel-heading">
            <h3>Weather & Risk Alerts</h3>
            <span className="chip">Operations</span>
          </div>
          <div className="alert-list">
            {dashboard.weatherAlerts.map((alert) => (
              <div className="alert-row" key={alert.day + alert.title}>
                <span className="alert-day">{alert.day}</span>
                <div>
                  <h4>{alert.title}</h4>
                  <p>{alert.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="panel analytics-panel">
          <div className="panel-heading">
            <h3>Profitability by Crop</h3>
            <span className="chip">Projection</span>
          </div>
          <div className="bar-list">
            {dashboard.analyticsBars.map((item) => (
              <div className="bar-row" key={item.crop}>
                <span>{item.crop}</span>
                <div className="bar-track">
                  <div className={`bar-fill tone-${item.tone}`} style={{ width: `${item.profit}%` }} />
                </div>
                <strong>{item.profit}%</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="panel pest-panel">
          <div className="panel-heading">
            <h3>Pest & Disease Detection</h3>
            <span className="chip">AI service</span>
          </div>
          <div className="upload-box">
            <p>Upload crop leaf image (wired for Flask endpoint)</p>
            <small>Endpoint: `POST /api/ai/pest-detect`</small>
          </div>
          <div className="detection-result">
            <h4>Latest result: {dashboard.pestResult.disease}</h4>
            <p>{dashboard.pestResult.solution}</p>
          </div>
        </article>
      </section>
    </>
  );
}
