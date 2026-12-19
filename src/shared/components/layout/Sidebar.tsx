import { NavLink, useLocation } from 'react-router-dom';
import { routes } from '@/app/router/routes';
import { useAuth } from '@/app/providers/AuthProvider';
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
  Shield,
  BarChart3,
  Building2,
  User,
} from 'lucide-react';
import { canManageUsers, canManageCinema, canImportTickets, canReviewOCR, canManageAccess, canReadDashboard, canReadReports } from '@/domain/shared/types/UserRole';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles?: string[];
}

const navItems: NavItem[] = [
  { label: 'Inicio', href: routes.dashboard, icon: <LayoutDashboard size={18} />, roles: ['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR', 'ACCESS_OPERATOR'] },
  { label: 'Sedes', href: routes.branches, icon: <Building2 size={18} />, roles: ['ADMIN'] },
  { label: 'Salas', href: routes.rooms, icon: <Layout size={18} />, roles: ['ADMIN', 'SUPERVISOR'] },
  { label: 'Películas', href: routes.movies, icon: <Film size={18} />, roles: ['ADMIN', 'SUPERVISOR'] },
  { label: 'Funciones', href: routes.showtimes, icon: <Ticket size={18} />, roles: ['ADMIN', 'SUPERVISOR'] },
  { label: 'Tickets', href: routes.tickets, icon: <Ticket size={18} />, roles: ['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR'] },
  { label: 'Importar tickets', href: routes.ticketImport, icon: <FileText size={18} />, roles: ['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR'] },
  { label: 'Revisión OCR', href: routes.ocrReview, icon: <Shield size={18} />, roles: ['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR'] },
  { label: 'Control de acceso', href: routes.accessControl, icon: <Scan size={18} />, roles: ['ADMIN', 'SUPERVISOR', 'ACCESS_OPERATOR'] },
  { label: 'Asistencia', href: routes.attendance, icon: <BarChart3 size={18} />, roles: ['ADMIN', 'SUPERVISOR'] },
  { label: 'Reportes', href: routes.reports, icon: <FileText size={18} />, roles: ['ADMIN', 'SUPERVISOR'] },
  { label: 'Mi perfil', href: routes.profile, icon: <User size={18} />, roles: ['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR', 'ACCESS_OPERATOR'] },
  { label: 'Usuarios', href: routes.users, icon: <Users size={18} />, roles: ['ADMIN'] },
];

const roleLabels: Record<string, string> = {
  ADMIN: 'Administrador',
  SUPERVISOR: 'Supervisor',
  TICKET_OPERATOR: 'Operador de boletería',
  ACCESS_OPERATOR: 'Operador de acceso',
};

export const Sidebar = () => {
  const { session, signOut } = useAuth();
  const location = useLocation();

  const visibleItems = navItems.filter((item) => {
    if (!item.roles) return true;
    if (!session) return false;
    return item.roles.includes(session.role);
  });

  if (!session) {
    return null;
  }

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r border-cinema-secondary/20 bg-cinema-card">
      <div className="p-5 border-b border-cinema-secondary/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cinema-primary flex items-center justify-center text-white">
            <span className="text-sm font-bold">C</span>
          </div>
          <div className="text-xl font-bold text-white tracking-tight">CineControl</div>
        </div>
        <p className="text-xs text-cinema-secondary mt-1 uppercase tracking-wider">
          Control de taquilla
        </p>
      </div>
      <nav className="flex-1 p-2 space-y-1">
        {visibleItems.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'nav-item-active' : ''}`
            }
            end={item.href === routes.dashboard}
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-cinema-secondary/10">
        <div className="flex items-center gap-2 px-3 py-2 text-xs text-cinema-secondary">
          <span className="w-2 h-2 rounded-full bg-cinema-success" />
          <span>{session.email}</span>
        </div>
        <div className="text-xs font-medium text-cinema-secondary px-3 mb-3 uppercase tracking-wider">
          {roleLabels[session.role] ?? session.role}
        </div>
        <button
          onClick={() => void signOut()}
          className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-cinema-error hover:bg-cinema-error/5 border border-cinema-error/10 transition-colors"
        >
          <LogOut size={18} />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
};
