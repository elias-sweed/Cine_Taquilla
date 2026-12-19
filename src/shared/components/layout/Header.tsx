import { useAuth } from '@/app/providers/AuthProvider';
import { Menu, Sun, Moon } from 'lucide-react';

export const Header = () => {
  const { session, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-input bg-background px-4">
      <button className="md:hidden">
        <Menu className="w-6 h-6" />
      </button>
      <div className="flex-1 flex items-center justify-between">
        <span className="text-sm font-semibold text-cinema-secondary">
          CineControl — Sala de control
        </span>
        <div className="flex items-center gap-3">
          <button className="rounded-lg p-2 text-cinema-secondary hover:bg-cinema-secondary/5">
            <Sun className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-input bg-cinema-dark/5">
            <span className="text-xs text-cinema-secondary">
              {session?.email ?? 'Invitado'}
            </span>
            <button
              onClick={() => void signOut()}
              className="text-xs underline text-cinema-error hover:text-cinema-error/80"
            >
              Salir
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
