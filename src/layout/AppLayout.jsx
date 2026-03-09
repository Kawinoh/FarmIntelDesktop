import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import { monthOptions, kenyaRegions } from "../data/kenya";
import { useAuth } from "../state/AuthContext";
import { usePreferences } from "../state/PreferencesContext";
import logo from "../../assets/logo.png";

const navItems = [
  { to: "/", label: "Dashboard", roles: ["admin", "manager", "field-officer", "analyst"] },
  { to: "/farm", label: "Farm", roles: ["admin", "manager", "field-officer"] },
  { to: "/market", label: "Market", roles: ["admin", "manager", "analyst", "field-officer"] },
  { to: "/ai", label: "AI Analysis", roles: ["admin", "manager", "field-officer"] },
  { to: "/reports", label: "Reports", roles: ["admin", "manager", "analyst"] },
  { to: "/admin", label: "Admin", roles: ["admin"] }
];

const pageTitles = {
  "/": "FarmIntel Dashboard",
  "/farm": "Farm Operations",
  "/market": "Market Intelligence",
  "/ai": "AI Analysis",
  "/reports": "Reports & Analytics",
  "/admin": "Admin Control Center"
};

export default function AppLayout() {
  const { user, role, logout, welcomeMessage, serverTime } = useAuth();
  const { region, month, season, setMonth, setRegion } = usePreferences();
  const location = useLocation();
  const navigate = useNavigate();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const allowedNav = navItems.filter((item) => item.roles.includes(role));
  const activeTitle = pageTitles[location.pathname] || "FarmIntel";
  const localTimeLabel = useMemo(
    () =>
      now.toLocaleString("en-KE", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }),
    [now]
  );

  return (
    <div className="app-shell">
      <div className="ambient-bg">
        <span className="orb orb-a" />
        <span className="orb orb-b" />
        <span className="orb orb-c" />
        <span className="grid-overlay" />
      </div>

      <aside className="sidebar">
        <div className="brand logo-brand">
          <img src={logo} alt="FarmIntel logo" />
          <div>
            <p className="brand-title">FarmIntel</p>
            <p className="brand-subtitle">Intelligent Farming Platform</p>
          </div>
        </div>

        <div className="user-card">
          <p className="small-label">Signed in</p>
          <strong>{user?.name}</strong>
          <p>{role}</p>
        </div>

        <nav className="nav-links">
          {allowedNav.map((item) => (
            <NavLink
              key={item.to}
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
              to={item.to}
              end={item.to === "/"}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-card">
          <p className="small-label">Kenya Region Settings</p>
          <label>
            Region
            <select value={region} onChange={(event) => setRegion(event.target.value)}>
              {kenyaRegions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label>
            Month
            <select value={month} onChange={(event) => setMonth(Number(event.target.value))}>
              {monthOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <p className="season-label">{season.label}</p>
        </div>

        <button
          className="logout-btn"
          onClick={async () => {
            await logout();
            navigate("/login", { replace: true });
          }}
        >
          Logout
        </button>
      </aside>

      <main className="main-content">
        <header className="hero app-header">
          <div>
            <p className="eyebrow">Kenya Smart Agriculture Workspace</p>
            <h1>{activeTitle}</h1>
            <p className="hero-copy">Welcome {user?.name}. Local time {localTimeLabel}.</p>
            <p className="hero-copy subtle-copy">
              {welcomeMessage || "Role-based workflows, API-driven widgets, and region-smart recommendations."}
            </p>
            {serverTime ? <p className="hero-copy subtle-copy">Server time: {serverTime}</p> : null}
          </div>
          <div className="hero-badges">
            <div className="badge">
              <span className="badge-dot" />
              Region: {region}
            </div>
            <div className="badge muted">Season: {season.label}</div>
          </div>
        </header>

        <Outlet />
        <Footer />
      </main>
    </div>
  );
}
