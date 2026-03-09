import { useEffect, useState } from "react";
import {
  createAdminUser,
  deleteAdminUser,
  getAdminPestAudits,
  getAdminUserActivities,
  getAdminUsers,
  getAllActivities
} from "../services/api";
import { useAuth } from "../state/AuthContext";

const roleOptions = [
  { value: "manager", label: "Manager" },
  { value: "field-officer", label: "Field Officer" },
  { value: "analyst", label: "Analyst" },
  { value: "admin", label: "Admin" }
];

function formatTime(value) {
  if (!value) {
    return "Never";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString("en-KE", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export default function AdminPage() {
  const { token, user } = useAuth();
  const [users, setUsers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [pestAudits, setPestAudits] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "manager"
  });

  const loadUsers = async (filter = statusFilter) => {
    const rows = await getAdminUsers(token, filter);
    setUsers(rows);
    if (!selectedUserId && rows.length) {
      setSelectedUserId(rows[0].id);
    }
    return rows;
  };

  const loadActivities = async (userId) => {
    if (userId) {
      const rows = await getAdminUserActivities(token, userId);
      setActivities(rows);
      return;
    }
    const rows = await getAllActivities(token);
    setActivities(rows);
  };

  const loadPestAudits = async () => {
    const rows = await getAdminPestAudits(token);
    setPestAudits(rows);
  };

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    Promise.all([loadUsers(""), loadActivities(""), loadPestAudits()])
      .catch((caughtError) => {
        if (isMounted) {
          setError(caughtError.message);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [token]);

  useEffect(() => {
    if (!selectedUserId) {
      loadActivities("");
      return;
    }
    loadActivities(selectedUserId).catch((caughtError) => setError(caughtError.message));
  }, [selectedUserId]);

  const onFilterChange = async (nextFilter) => {
    setStatusFilter(nextFilter);
    try {
      const rows = await loadUsers(nextFilter);
      setSelectedUserId(rows.length ? rows[0].id : "");
    } catch (caughtError) {
      setError(caughtError.message);
    }
  };

  const onCreateUser = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await createAdminUser(token, form);
      setForm({ name: "", email: "", password: "", role: "manager" });
      await loadUsers(statusFilter);
    } catch (caughtError) {
      setError(caughtError.message);
    }
  };

  const onDeleteUser = async (userId) => {
    setError("");
    try {
      await deleteAdminUser(token, userId);
      const rows = await loadUsers(statusFilter);
      if (!rows.find((item) => item.id === selectedUserId)) {
        setSelectedUserId(rows.length ? rows[0].id : "");
      }
    } catch (caughtError) {
      setError(caughtError.message);
    }
  };

  if (isLoading) {
    return <section className="panel loading-panel">Loading admin controls...</section>;
  }

  return (
    <section className="page-grid">
      {error ? <section className="panel error-panel">{error}</section> : null}

      <article className="panel">
        <div className="panel-heading">
          <h3>User Management</h3>
          <span className="chip chip-live">Live API</span>
        </div>
        <form className="admin-form" onSubmit={onCreateUser}>
          <label>
            Name
            <input
              type="text"
              required
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="Full name"
            />
          </label>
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
            <input
              type="password"
              required
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              placeholder="Initial password"
            />
          </label>
          <label>
            Role
            <select value={form.role} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}>
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <button type="submit">Add User</button>
        </form>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>Active / Offline Users</h3>
          <select className="status-filter" value={statusFilter} onChange={(event) => onFilterChange(event.target.value)}>
            <option value="">All</option>
            <option value="online">Online</option>
            <option value="offline">Offline</option>
          </select>
        </div>

        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last Seen</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((entry) => (
              <tr key={entry.id}>
                <td>
                  <button className="link-button" onClick={() => setSelectedUserId(entry.id)}>
                    {entry.name}
                  </button>
                </td>
                <td>{entry.role}</td>
                <td>
                  <span className={`status-pill ${entry.status}`}>{entry.status}</span>
                </td>
                <td>{formatTime(entry.lastSeen)}</td>
                <td>
                  {entry.id === user?.id ? (
                    <span className="muted-text">Current admin</span>
                  ) : (
                    <button className="danger-btn" onClick={() => onDeleteUser(entry.id)}>
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {users.length === 0 ? (
              <tr>
                <td colSpan="5" className="muted-text">
                  No users found for this filter.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>User Activity Log</h3>
          <span className="chip">{selectedUserId ? `User ${selectedUserId}` : "All users"}</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>User ID</th>
              <th>Action</th>
              <th>Path</th>
            </tr>
          </thead>
          <tbody>
            {activities.map((activity) => (
              <tr key={activity.id}>
                <td>{formatTime(activity.timestamp)}</td>
                <td>{activity.userId}</td>
                <td>{activity.action}</td>
                <td>{activity.path}</td>
              </tr>
            ))}
            {activities.length === 0 ? (
              <tr>
                <td colSpan="4" className="muted-text">
                  No activity records yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>Pest Upload Audit Log</h3>
          <span className="chip chip-live">Metadata</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>User ID</th>
              <th>File</th>
              <th>Crop/Field</th>
              <th>Diagnosis</th>
              <th>Model</th>
            </tr>
          </thead>
          <tbody>
            {pestAudits.map((audit) => (
              <tr key={audit.id}>
                <td>{formatTime(audit.createdAt)}</td>
                <td>{audit.userId}</td>
                <td>
                  <strong>{audit.filename}</strong>
                  <div className="muted-text">
                    {audit.mimeType} | {audit.fileSizeBytes} bytes
                  </div>
                </td>
                <td>
                  {(audit.cropType || "-") + " / " + (audit.fieldName || "-")}
                  <div className="muted-text">{audit.region}</div>
                </td>
                <td>
                  {audit.diagnosis}
                  <div className="muted-text">{audit.confidence}</div>
                </td>
                <td>{audit.modelName || audit.source}</td>
              </tr>
            ))}
            {pestAudits.length === 0 ? (
              <tr>
                <td colSpan="6" className="muted-text">
                  No pest audits recorded yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </article>
    </section>
  );
}
