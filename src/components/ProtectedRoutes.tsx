import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { Spinner } from '@/components/ui';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { session, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner label="Checking your session…" />;
  if (!session) return <Navigate to="/login" state={{ from: location }} replace />;
  if (!profile) return <Spinner label="Loading your profile…" />;
  return <>{children}</>;
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { session, profile, loading } = useAuth();

  if (loading) return <Spinner label="Checking your session…" />;
  if (!session) return <Navigate to="/admin/login" replace />;
  if (!profile) return <Spinner label="Loading your profile…" />;
  if (profile.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
