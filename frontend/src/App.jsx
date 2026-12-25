import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './admin/context/AuthContext';
import { ProtectedRoute, SuperAdminRoute } from './admin/components/ProtectedRoute';
import { PublicLayout } from './components/layout/PublicLayout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './pages/HomePage';

// Lazy-loaded Public Pages
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const EventsPage = lazy(() => import('./pages/EventsPage').then((m) => ({ default: m.EventsPage })));
const CommitteePage = lazy(() => import('./pages/CommitteePage').then((m) => ({ default: m.CommitteePage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));

// Lazy-loaded Admin Portal (excluded from initial public JS bundle)
const LoginPage = lazy(() => import('./admin/pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const AdminLayout = lazy(() => import('./admin/AdminLayout').then((m) => ({ default: m.AdminLayout })));
const DashboardOverview = lazy(() => import('./admin/pages/DashboardOverview').then((m) => ({ default: m.DashboardOverview })));
const EventsManager = lazy(() => import('./admin/pages/EventsManager').then((m) => ({ default: m.EventsManager })));
const CommitteeManager = lazy(() => import('./admin/pages/CommitteeManager').then((m) => ({ default: m.CommitteeManager })));
const SiteSettings = lazy(() => import('./admin/pages/SiteSettings').then((m) => ({ default: m.SiteSettings })));
const AdminUsersManager = lazy(() => import('./admin/pages/AdminUsersManager').then((m) => ({ default: m.AdminUsersManager })));
const SocialPostsManager = lazy(() => import('./admin/pages/SocialPostsManager').then((m) => ({ default: m.SocialPostsManager })));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-stone-50">
      <div className="flex flex-col items-center space-y-3">
        <div className="w-8 h-8 border-4 border-emerald-900 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-semibold text-stone-500 uppercase tracking-widest">Loading...</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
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
                  <Route path="social-posts" element={<SocialPostsManager />} />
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
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
