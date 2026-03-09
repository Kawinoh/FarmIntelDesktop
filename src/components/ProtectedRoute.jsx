import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../state/AuthContext";

function AccessDenied() {
  return (
    <section className="panel access-panel">
      <h3>Access Restricted</h3>
      <p>Your role does not have permission to open this page.</p>
    </section>
  );
}

export default function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, role, isSessionLoading } = useAuth();
  const location = useLocation();

  if (isSessionLoading) {
    return <section className="panel loading-panel">Restoring session...</section>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles?.length && !allowedRoles.includes(role)) {
    return <AccessDenied />;
  }

  if (children) {
    return children;
  }

  return <Outlet />;
}
