import { NavLink } from 'react-router-dom';
import { routes } from '@/app/router/routes';
import {
  LayoutDashboard,
  Film,
  Layout,
  Ticket,
  Scan,
  FileText,
  Users,
  Settings,
  LogOut,
} from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const adminItems: NavItem[] = [
  { label: 'Dashboard', href: routes.dashboard, icon: <LayoutDashboard size={18} /> },
  { label: 'Películas', href: routes.movies, icon: <Film size={18} /> },
  { label: 'Salas', href: routes.rooms, icon: <Layout size={18} /> },
  { label: 'Funciones', href: routes.showtimes, icon: <Ticket size={18} /> },
  { label: 'Tickets', href: routes.tickets, icon: <Ticket size={18} /> },
  { label: 'Importar tickets', href: routes.ticketImport, icon: <FileText size={18} /> },
  { label: 'Acceso', href: routes.accessControl, icon: <Scan size={18} /> },
  { label: 'Asistencia', href: routes.attendance, icon: <Users size={18} /> },
  { label: 'Reportes', href: routes.reports, icon: <FileText size={18} /> },
  { label: 'Usuarios', href: routes.users, icon: <Settings size={18} /> },
];

export const Sidebar = () => {
  return (
    <aside className="hidden md:flex w-64 flex-col border-r border-input bg-background">
      <div className="p-4">
        <div className="text-xl font-bold text-cinema-primary tracking-tight">
          CineControl
        </div>
        <p className="text-xs text-cinema-secondary mt-1">Control de taquilla</p>
      </div>
      <nav className="flex-1 p-2 space-y-1">
        {adminItems.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-cinema-primary/10 text-cinema-primary'
                  : 'text-cinema-secondary hover:bg-cinema-secondary/5'
              }`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-input">
        <button className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-cinema-error hover:bg-cinema-error/5">
          <LogOut size={18} />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
};
