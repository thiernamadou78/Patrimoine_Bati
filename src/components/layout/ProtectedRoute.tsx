import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const session = useAuth().getSession();
  if (!session) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
