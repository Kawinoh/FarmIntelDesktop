import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import logo from "../../assets/logo.png";
import { useAuth } from "../state/AuthContext";

const IDLE_LOGOUT_NOTICE_KEY = "farmintel_idle_logout_notice";

const registerRoleOptions = [
  { value: "manager", label: "Manager" },
  { value: "field-officer", label: "Field Officer" },
  { value: "analyst", label: "Analyst" }
];

export default function LoginPage() {
  const { isAuthenticated, login, register, isAuthenticating } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "field-officer"
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from?.pathname || "/";

  useEffect(() => {
    const storedNotice = sessionStorage.getItem(IDLE_LOGOUT_NOTICE_KEY) || "";
    if (storedNotice) {
      setNotice(storedNotice);
      sessionStorage.removeItem(IDLE_LOGOUT_NOTICE_KEY);
    }
  }, []);

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      if (mode === "register") {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role
        });
      } else {
        await login({ email: form.email.trim(), password: form.password });
      }
      navigate(redirectTarget, { replace: true });
    } catch (caughtError) {
      setError(caughtError.message);
    }
  };

  return (
    <div className="login-shell">
      <div className="ambient-bg">
        <span className="orb orb-a" />
        <span className="orb orb-b" />
        <span className="orb orb-c" />
      </div>

      <section className="login-card">
        <img src={logo} alt="FarmIntel logo" className="login-logo" />
        <h1>{mode === "register" ? "Create Account" : "FarmIntel Login"}</h1>
        <p>
          {mode === "register"
            ? "Register as Manager, Field Officer, or Analyst. Admin is system-controlled."
            : "Sign in with your credentials. Default admin credential is in README."}
        </p>

        <form onSubmit={onSubmit}>
          {mode === "register" ? (
            <label>
              Full Name
              <input
                type="text"
                required
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="Your Name..."
              />
            </label>
          ) : null}

          <label>
            Email
            <input
              type="email"
              required
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              placeholder="name@farmintel.co.ke"
            />
          </label>
          <label>
            Password
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                placeholder="Enter password"
              />
              <button
                type="button"
                className="show-password-btn"
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          {mode === "register" ? (
            <label>
              Role
              <select value={form.role} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}>
                {registerRoleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          {error ? <p className="error-text">{error}</p> : null}
          {notice ? <p className="muted-text">{notice}</p> : null}

          <button type="submit" disabled={isAuthenticating}>
            {isAuthenticating ? "Please wait..." : mode === "register" ? "Create Account" : "Sign In"}
          </button>
        </form>

        <button className="mode-switch" onClick={() => setMode((current) => (current === "login" ? "register" : "login"))}>
          {mode === "login" ? "New user? Register here" : "Already have an account? Sign in"}
        </button>
      </section>
    </div>
  );
}
