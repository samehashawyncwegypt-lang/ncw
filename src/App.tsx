import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastBanner } from './components/ToastBanner';
import { AppProvider, useApp } from './context/AppContext';
import { BoardPage } from './pages/BoardPage';
import { BylawsPage } from './pages/BylawsPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { MyCardPage } from './pages/MyCardPage';
import { MySubscriptionsPage } from './pages/MySubscriptionsPage';
import { NewsPage } from './pages/NewsPage';
import { SearchPage } from './pages/SearchPage';
import { AdminContentPage } from './pages/admin/AdminContentPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminImportPage } from './pages/admin/AdminImportPage';
import { AdminMembersPage } from './pages/admin/AdminMembersPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { AdminPlanFiscalPage } from './pages/admin/AdminPlanFiscalPage';
import { AdminRemindersPage } from './pages/admin/AdminRemindersPage';
import { AdminRetirementPage } from './pages/admin/AdminRetirementPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session } = useApp();
  if (!session) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, isAdmin } = useApp();
  if (!session) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <HomePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-card"
        element={
          <ProtectedRoute>
            <MyCardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/subscriptions"
        element={
          <ProtectedRoute>
            <MySubscriptionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/board"
        element={
          <ProtectedRoute>
            <BoardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/bylaws"
        element={
          <ProtectedRoute>
            <BylawsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/news"
        element={
          <ProtectedRoute>
            <NewsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contact"
        element={
          <ProtectedRoute>
            <ContactPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/search"
        element={
          <ProtectedRoute>
            <SearchPage />
          </ProtectedRoute>
        }
      />

      {/* Phase 2 Admin Routes */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminDashboardPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/members"
        element={
          <AdminRoute>
            <AdminMembersPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/payments"
        element={
          <AdminRoute>
            <AdminPaymentsPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/reminders"
        element={
          <AdminRoute>
            <AdminRemindersPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/import"
        element={
          <AdminRoute>
            <AdminImportPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/retirement"
        element={
          <AdminRoute>
            <AdminRetirementPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/plan"
        element={
          <AdminRoute>
            <AdminPlanFiscalPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/content"
        element={
          <AdminRoute>
            <AdminContentPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <AdminRoute>
            <AdminSettingsPage />
          </AdminRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <AppRoutes />
        <ToastBanner />
      </HashRouter>
    </AppProvider>
  );
};

export default App;
