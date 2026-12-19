import { useNavigate } from 'react-router-dom';
import { LogOut, User, CalendarDays } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthProvider';
import { routes } from '@/app/router/routes';

const roleLabels: Record<string, string> = {
  ADMIN: 'Administrador',
  SUPERVISOR: 'Supervisor',
  TICKET_OPERATOR: 'Operador de boletería',
  ACCESS_OPERATOR: 'Operador de acceso',
};

export const Header = () => {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();

  const today = new Date().toLocaleDateString('es-PE', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const handleLogout = async () => {
    await signOut();
    navigate(routes.login, { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-cinema-secondary/10 bg-cinema-card px-4">
      <div className="flex-1 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">
            {session ? `Hola, ${session.email.split('@')[0]}` : 'CineControl'}
          </p>
          <p className="text-xs text-cinema-secondary truncate">
            {session ? roleLabels[session.role] ?? session.role : 'Sala de control'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-cinema-secondary">
            <CalendarDays className="w-4 h-4" />
            {today}
          </span>
          <button
            onClick={() => navigate(routes.profile)}
            className="rounded-lg p-2 text-cinema-secondary hover:bg-cinema-secondary/10 hover:text-white transition-colors"
            aria-label="Mi perfil"
            title="Mi perfil"
          >
            <User className="w-5 h-5" />
          </button>
          <button
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-cinema-error hover:bg-cinema-error/5 border border-cinema-error/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Salir
          </button>
        </div>
      </div>
    </header>
  );
};
