import { Link } from 'react-router-dom';

export const NotFoundPage = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-cinema-secondary">
      <h1 className="text-2xl font-bold">Página no encontrada</h1>
      <p className="mt-2 text-sm">La ruta solicitada no existe.</p>
      <div className="mt-4">
        <Link to="/" className="text-cinema-primary hover:text-cinema-primary/90 font-medium transition-colors">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
};
