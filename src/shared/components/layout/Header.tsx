import { useAuth } from '@/app/providers/AuthProvider';
import { Menu, Bell, HelpCircle } from 'lucide-react';

export const Header = () => {
  const { session, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-cinema-secondary/10 bg-cinema-card px-4">
      <button className="lg:hidden">
        <Menu className="w-6 h-6 text-cinema-secondary" />
      </button>
      <div className="flex-1 flex items-center justify-between">
        <span className="text-sm font-semibold text-cinema-secondary">
          CineControl — Sala de control
        </span>
        <div className="flex items-center gap-3">
          <button className="lg:hidden rounded-lg p-2 text-cinema-secondary hover:bg-cinema-secondary/10">
            <HelpCircle className="w-5 h-5" />
          </button>
          <button className="lg:hidden rounded-lg p-2 text-cinema-secondary hover:bg-cinema-secondary/10">
            <Bell className="w-5 h-5" />
          </button>
          <button
            onClick={() => void signOut()}
            className="hidden lg:flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-cinema-error hover:bg-cinema-error/5 border border-cinema-error/10 transition-colors"
          >
            <LogOutIcon className="w-4 h-4" />
            Salir
          </button>
        </div>
      </div>
    </header>
  );
};

const LogOutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
);
