import { Menu, Bell, HelpCircle, LogOut } from 'lucide-react';

export const Header = () => {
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
            className="hidden lg:flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-cinema-error hover:bg-cinema-error/5 border border-cinema-error/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Salir
          </button>
        </div>
      </div>
    </header>
  );
};
