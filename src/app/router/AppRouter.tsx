import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { routes } from './routes';
import { WelcomePage } from '@/features/dashboard/components/WelcomePage';
import { LoginPage } from '@/features/authentication/components/LoginPage';
import { NotFoundPage } from '@/shared/components/states/NotFoundPage';
import { ConfigPendingPage } from '@/features/dashboard/components/ConfigPendingPage';
import { MainLayout } from '@/app/layouts/MainLayout';
import { AuthProvider } from '@/app/providers/AuthProvider';

const router = createBrowserRouter([
  {
    path: routes.root,
    element: <WelcomePage />,
  },
  {
    path: routes.login,
    element: <LoginPage />,
  },
  {
    path: routes.config,
    element: <ConfigPendingPage />,
  },
  {
    path: routes.dashboard,
    element: (
      <MainLayout>
        <WelcomePage />
      </MainLayout>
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
