import { Link } from 'react-router-dom';
import { routes } from '@/app/router/routes';
import { Button } from '@/shared/components/ui/button';

export const NotFoundPage = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-cinema-secondary">
      <h1 className="text-2xl font-bold">Página no encontrada</h1>
      <p className="mt-2 text-sm">La ruta solicitada no existe.</p>
      <Button asChild className="mt-4" to={routes.root}>
        Volver al inicio
      </Button>
    </div>
  );
};
