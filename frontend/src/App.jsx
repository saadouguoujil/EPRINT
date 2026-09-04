import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./shared/hooks/useAuth";

import AppLayout from "./shared/components/AppLayout";

// Auth
import LoginPage from "./features/auth/LoginPage";
import RegisterPage from "./features/auth/RegisterPage";

// Dashboard
import DashboardPage from "./features/dashboard/DashboardPage";

// Alertes
import AlertsPage from "./features/alertes/AlertsPage";
import AlertDetail from "./features/alertes/AlertDetail";

// Historique
import ActivityLogPage from "./features/historique/ActivityLogPage";

// Admin
import AdminHomePage from "./features/admin/AdminHomePage";
import UsersManagementPage from "./features/admin/UsersManagementPage";
import MonthlyBackupPage from "./features/admin/MonthlyBackupPage";
import SystemStatusPage from "./features/admin/SystemStatusPage";
import NetworkDiscoveryPage from "./features/admin/NetworkDiscoveryPage";

// Public
import HomePage from "./features/public/HomePage";
import ContactForm from "./features/public/ContactForm";

function PrivateRoute({ children, adminOnly = false }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (
    adminOnly &&
    user.role !== "ADMINISTRATEUR"
  ) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function PrivateLayout({ children, adminOnly = false }) {
  return (
    <PrivateRoute adminOnly={adminOnly}>
      <AppLayout>
        {children}
      </AppLayout>
    </PrivateRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* PUBLIC */}
          <Route path="/" element={<HomePage />} />
          <Route path="/contact" element={<ContactForm />} />

          {/* AUTH */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* UTILISATEUR / ADMIN */}
          <Route
            path="/dashboard"
            element={
              <PrivateLayout>
                <DashboardPage />
              </PrivateLayout>
            }
          />

          <Route
            path="/alertes"
            element={
              <PrivateLayout>
                <AlertsPage />
              </PrivateLayout>
            }
          />

          <Route
            path="/alertes/:id"
            element={
              <PrivateLayout>
                <AlertDetail />
              </PrivateLayout>
            }
          />

          <Route
            path="/historique"
            element={
              <PrivateLayout>
                <ActivityLogPage />
              </PrivateLayout>
            }
          />

          {/* ADMIN */}
          <Route
            path="/admin"
            element={
              <PrivateLayout adminOnly>
                <AdminHomePage />
              </PrivateLayout>
            }
          >
            <Route
              path="users"
              element={<UsersManagementPage />}
            />

            <Route path="status" element={<SystemStatusPage />} />
            <Route path="discovery" element={<NetworkDiscoveryPage />} />

            <Route
              path="backups"
              element={<MonthlyBackupPage />}
            />

            <Route
              path="status"
              element={<SystemStatusPage />}
            />
          </Route>

          {/* UNKNOWN */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
