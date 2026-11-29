import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './admin/context/AuthContext';
import { ProtectedRoute, SuperAdminRoute } from './admin/components/ProtectedRoute';
import { LoginPage } from './admin/pages/LoginPage';
import { AdminLayout } from './admin/AdminLayout';
import { DashboardOverview } from './admin/pages/DashboardOverview';
import { EventsManager } from './admin/pages/EventsManager';
import { CommitteeManager } from './admin/pages/CommitteeManager';
import { SiteSettings } from './admin/pages/SiteSettings';
import { AdminUsersManager } from './admin/pages/AdminUsersManager';

// Public Multi-Page Layout & Pages
import { PublicLayout } from './components/layout/PublicLayout';
import { HomePage } from './pages/HomePage';
import { EventsPage } from './pages/EventsPage';
import { CommitteePage } from './pages/CommitteePage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Multi-Page Website */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/committee" element={<CommitteePage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>

          {/* Admin Login Screen */}
          <Route path="/admin/login" element={<LoginPage />} />

          {/* Protected Admin Portal */}
          <Route path="/admin" element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<DashboardOverview />} />
              <Route path="events" element={<EventsManager />} />
              <Route path="committee" element={<CommitteeManager />} />
              <Route path="settings" element={<SiteSettings />} />

              {/* Super Admin Exclusive Route */}
              <Route element={<SuperAdminRoute />}>
                <Route path="users" element={<AdminUsersManager />} />
              </Route>
            </Route>
          </Route>

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
