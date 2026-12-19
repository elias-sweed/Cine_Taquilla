import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { routes, homeRouteForRole } from './routes';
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
import { RegistroPage } from '@/features/registro/components/RegistroPage';
import { TicketImportPage } from '@/features/ticket-import/components/TicketImportPage';
import { OcrReviewPage } from '@/features/ocr-review/components/OcrReviewPage';
import { AttendancePage } from '@/features/attendance/components/AttendancePage';

// Redirige según el estado de autenticación real y el rol del trabajador.
const RootRedirect = () => {
  const { session, loading } = useAuth();
  if (loading) {
    return null;
  }
  return (
    <Navigate
      to={session?.isAuthenticated ? homeRouteForRole(session.role) : routes.login}
      replace
    />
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
        path: routes.registro,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR']}>
            <RegistroPage />
          </ProtectedRoute>
        ),
      },
      {
        path: routes.ticketImport,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR']}>
            <TicketImportPage />
          </ProtectedRoute>
        ),
      },
      {
        path: routes.ocrReview,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR']}>
            <OcrReviewPage />
          </ProtectedRoute>
        ),
      },
      {
        path: routes.attendance,
        element: <AttendancePage />,
      },
      {
        path: routes.dashboard,
        element: (
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <DashboardPage />
          </ProtectedRoute>
        ),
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
      // Rutas antiguas: se mantienen redirigidas para no romper enlaces
      {
        path: routes.tickets,
        element: <Navigate to={routes.registro} replace />,
      },
      {
        path: routes.accessControl,
        element: <Navigate to={routes.attendance} replace />,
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
