import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./layout/AppLayout";
import AIPage from "./pages/AIPage";
import AdminPage from "./pages/AdminPage";
import DashboardPage from "./pages/DashboardPage";
import FarmPage from "./pages/FarmPage";
import LoginPage from "./pages/LoginPage";
import MarketPage from "./pages/MarketPage";
import NotFoundPage from "./pages/NotFoundPage";
import ReportsPage from "./pages/ReportsPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route
            path="farm"
            element={
              <ProtectedRoute allowedRoles={["admin", "manager", "field-officer"]}>
                <FarmPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="market"
            element={
              <ProtectedRoute allowedRoles={["admin", "manager", "analyst", "field-officer"]}>
                <MarketPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="ai"
            element={
              <ProtectedRoute allowedRoles={["admin", "manager", "field-officer"]}>
                <AIPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="reports"
            element={
              <ProtectedRoute allowedRoles={["admin", "manager", "analyst"]}>
                <ReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
