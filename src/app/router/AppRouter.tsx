import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { routes } from './routes';
import { LoginPage } from '@/features/authentication/components/LoginPage';
import { NotFoundPage } from '@/shared/components/states/NotFoundPage';
import { MainLayout } from '@/app/layouts/MainLayout';
import { AuthProvider, useAuth } from '@/app/providers/AuthProvider';
import { ProtectedRoute } from '@/app/router/ProtectedRoute';
import { ConfigGuard } from '@/app/router/ConfigGuard';
import { DashboardPage } from '@/features/dashboard/components/DashboardPage';
import { BranchesPage } from '@/features/branches/components/BranchesPage';
import { RoomsPage } from '@/features/rooms/components/RoomsPage';
import { MoviesPage } from '@/features/movies/components/MoviesPage';
import { ShowtimesPage } from '@/features/showtimes/components/ShowtimesPage';
import { PendingFeaturePage } from '@/shared/components/states/PendingFeaturePage';
import { ProfilePage } from '@/features/users/components/ProfilePage';

// Redirige según el estado de autenticación real:
// con sesión activa va al dashboard, sin sesión va al login.
const RootRedirect = () => {
  const { session, loading } = useAuth();
  if (loading) {
    return null;
  }
  return (
    <Navigate to={session?.isAuthenticated ? routes.dashboard : routes.login} replace />
  );
};

const router = createBrowserRouter([
  {
    path: routes.root,
    element: <RootRedirect />,
  },
  {
    path: routes.login,
    element: <LoginPage />,
  },
  {
    path: routes.config,
    element: <ConfigGuard />,
  },
  {
    // Layout compartido por todas las páginas protegidas (sidebar + header)
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: routes.dashboard,
        element: <DashboardPage />,
      },
      {
        path: routes.branches,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <BranchesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: routes.rooms,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR']}>
            <RoomsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: routes.movies,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR']}>
            <MoviesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: routes.showtimes,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR']}>
            <ShowtimesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: routes.tickets,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR']}>
            <PendingFeaturePage module="Tickets" />
          </ProtectedRoute>
        ),
      },
      {
        path: routes.ticketImport,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR']}>
            <PendingFeaturePage module="Importación de tickets" />
          </ProtectedRoute>
        ),
      },
      {
        path: routes.ocrReview,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR']}>
            <PendingFeaturePage module="Revisión OCR" />
          </ProtectedRoute>
        ),
      },
      {
        path: routes.accessControl,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'ACCESS_OPERATOR']}>
            <PendingFeaturePage module="Control de acceso" />
          </ProtectedRoute>
        ),
      },
      {
        path: routes.attendance,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR']}>
            <PendingFeaturePage module="Asistencia" />
          </ProtectedRoute>
        ),
      },
      {
        path: routes.reports,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR']}>
            <PendingFeaturePage module="Reportes" />
          </ProtectedRoute>
        ),
      },
      {
        path: routes.profile,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR', 'ACCESS_OPERATOR']}>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
      {
        path: routes.users,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <PendingFeaturePage module="Usuarios" />
          </ProtectedRoute>
        ),
      },
    ],
  },
  {
    path: routes.notFound,
    element: <NotFoundPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

export const AppRouter = () => {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
};
