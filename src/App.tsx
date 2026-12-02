import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/lib/auth';
import { supabaseConfigMissing } from '@/lib/supabase';
import AppLayout from '@/components/AppLayout';
import { RequireAdmin, RequireAuth } from '@/components/ProtectedRoutes';
import ConfigErrorScreen from '@/components/ConfigErrorScreen';
import AuthPage from '@/pages/AuthPage';
import AdminLoginPage from '@/pages/AdminLoginPage';
import StudentDashboard from '@/pages/StudentDashboard';
import AdminDashboard from '@/pages/AdminDashboard';
import LandingPage from '@/pages/LandingPage';
import BuildingsPage from '@/pages/BuildingsPage';
import {
  ClipboardList,
  FilePlus2,
  LayoutDashboard,
  MapPin,
} from 'lucide-react';

const BUILDINGS_NAV = {
  to: '/buildings',
  label: 'Campus buildings',
  icon: <MapPin className="h-4 w-4" />,
};

export default function App() {
  if (supabaseConfigMissing) {
    return <ConfigErrorScreen />;
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage mode="signin" />} />
          <Route path="/register" element={<AuthPage mode="signup" />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />

          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <AppLayout
                  navItems={[
                    { to: '/dashboard', label: 'My complaints', icon: <LayoutDashboard className="h-4 w-4" /> },
                    { to: '/buildings', label: 'Campus buildings', icon: <MapPin className="h-4 w-4" /> },
                  ]}
                >
                  <StudentDashboard />
                </AppLayout>
              </RequireAuth>
            }
          />

          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AppLayout
                  navItems={[
                    {
                      to: '/admin',
                      label: 'All complaints',
                      icon: <ClipboardList className="h-4 w-4" />,
                      end: true,
                    },
                    { to: '/buildings', label: 'Campus buildings', icon: <MapPin className="h-4 w-4" /> },
                  ]}
                >
                  <AdminDashboard />
                </AppLayout>
              </RequireAdmin>
            }
          />

          <Route
            path="/buildings"
            element={
              <RequireAuth>
                <AppLayout navItems={[BUILDINGS_NAV]}>
                  <BuildingsPage />
                </AppLayout>
              </RequireAuth>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
