import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthContext } from './context/AuthContext';
import { FullPageLoader } from './components/ui/LoadingSpinner';

// Layouts
import { AppLayout } from './layouts/AppLayout';
import { AdminLayout } from './layouts/AdminLayout';

// Public pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

// User pages
import { DashboardPage } from './pages/DashboardPage';
import { WithdrawPage } from './pages/banking/WithdrawPage';
import { DepositPage } from './pages/banking/DepositPage';
import { TransferPage } from './pages/banking/TransferPage';
import { BalancePage } from './pages/banking/BalancePage';
import { StatementPage } from './pages/banking/StatementPage';
import { TransactionDetailPage } from './pages/banking/TransactionDetailPage';
import { ChangePinPage } from './pages/banking/ChangePinPage';
import { ProfilePage } from './pages/ProfilePage';

// Admin pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminTransactionsPage } from './pages/admin/AdminTransactionsPage';
import { AdminATMPage } from './pages/admin/AdminATMPage';

// ─── Route Guards ──────────────────────────────────────────────────────────────

/** Redirects unauthenticated users to /login */
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { currentUser, loading } = useAuthContext();
  if (loading) return <FullPageLoader message="Authenticating..." />;
  if (!currentUser) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

/** Redirects non-admins to /dashboard */
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, isAdmin, loading, userProfile } = useAuthContext();
  if (loading) return <FullPageLoader message="Verifying access..." />;
  if (!currentUser) return <Navigate to="/login" replace />;
  // Wait for profile to load before checking role
  if (currentUser && !userProfile) return <FullPageLoader message="Loading profile..." />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

/** Redirects authenticated users away from login/register to their home */
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, isAdmin, loading } = useAuthContext();
  if (loading) return <FullPageLoader message="Loading..." />;
  if (currentUser) {
    return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
  }
  return <>{children}</>;
};

// ─── App Routes ────────────────────────────────────────────────────────────────

const App: React.FC = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <RegisterPage />
          </PublicRoute>
        }
      />

      {/* Protected user routes inside AppLayout */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/withdraw" element={<WithdrawPage />} />
        <Route path="/deposit" element={<DepositPage />} />
        <Route path="/transfer" element={<TransferPage />} />
        <Route path="/balance" element={<BalancePage />} />
        <Route path="/statement" element={<StatementPage />} />
        <Route path="/transaction/:id" element={<TransactionDetailPage />} />
        <Route path="/change-pin" element={<ChangePinPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      {/* Admin routes inside AdminLayout */}
      <Route
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/transactions" element={<AdminTransactionsPage />} />
        <Route path="/admin/atm" element={<AdminATMPage />} />
      </Route>

      {/* Catch-all: redirect to landing */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
