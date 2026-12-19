import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/providers/AuthProvider';
import { routes } from './routes';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { session, loading } = useAuth();
  const navigate = useNavigate();

  // Redirigir después del render, no durante
  useEffect(() => {
    if (loading) {
      return;
    }
    if (!session?.isAuthenticated) {
      navigate(routes.login, { replace: true });
      return;
    }
    if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
      navigate(routes.notFound, { replace: true });
    }
  }, [session, loading, navigate, allowedRoles]);

  if (loading) {
    return null;
  }

  if (!session?.isAuthenticated) {
    return null;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
    return null;
  }

  return <>{children}</>;
};
