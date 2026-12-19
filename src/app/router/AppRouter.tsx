import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { routes } from './routes';
import { LoginPage } from '@/features/authentication/components/LoginPage';
import { NotFoundPage } from '@/shared/components/states/NotFoundPage';
import { ConfigPendingPage } from '@/features/dashboard/components/ConfigPendingPage';
import { MainLayout } from '@/app/layouts/MainLayout';
import { AuthProvider } from '@/app/providers/AuthProvider';
import { ProtectedRoute } from '@/app/router/ProtectedRoute';
import { ConfigGuard } from '@/app/router/ConfigGuard';
import { DashboardPage } from '@/features/dashboard/components/DashboardPage';
import { BranchesPage } from '@/features/branches/components/BranchesPage';
import { RoomsPage } from '@/features/rooms/components/RoomsPage';
import { MoviesPage } from '@/features/movies/components/MoviesPage';
import { ShowtimesPage } from '@/features/showtimes/components/ShowtimesPage';
import { PendingFeaturePage } from '@/shared/components/states/PendingFeaturePage';
import { ProfilePage } from '@/features/users/components/ProfilePage';

const router = createBrowserRouter([
  {
    path: routes.root,
    element: <Navigate to={routes.login} replace />,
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
    path: routes.dashboard,
    element: (
      <ProtectedRoute>
        <MainLayout>
          <DashboardPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: routes.branches,
    element: (
      <ProtectedRoute allowedRoles={['ADMIN']}>
        <MainLayout>
          <BranchesPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: routes.rooms,
    element: (
      <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR']}>
        <MainLayout>
          <RoomsPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: routes.movies,
    element: (
      <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR']}>
        <MainLayout>
          <MoviesPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: routes.showtimes,
    element: (
      <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR']}>
        <MainLayout>
          <ShowtimesPage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: routes.tickets,
    element: (
      <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR']}>
        <MainLayout>
          <PendingFeaturePage module="Tickets" />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: routes.ticketImport,
    element: (
      <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR']}>
        <MainLayout>
          <PendingFeaturePage module="Importación de tickets" />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: routes.ocrReview,
    element: (
      <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR']}>
        <MainLayout>
          <PendingFeaturePage module="Revisión OCR" />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: routes.accessControl,
    element: (
      <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'ACCESS_OPERATOR']}>
        <MainLayout>
          <PendingFeaturePage module="Control de acceso" />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: routes.attendance,
    element: (
      <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR']}>
        <MainLayout>
          <PendingFeaturePage module="Asistencia" />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: routes.reports,
    element: (
      <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR']}>
        <MainLayout>
          <PendingFeaturePage module="Reportes" />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: routes.profile,
    element: (
      <ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR', 'ACCESS_OPERATOR']}>
        <MainLayout>
          <ProfilePage />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: routes.users,
    element: (
      <ProtectedRoute allowedRoles={['ADMIN']}>
        <MainLayout>
          <PendingFeaturePage module="Usuarios" />
        </MainLayout>
      </ProtectedRoute>
    ),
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
