import { NavLink } from 'react-router-dom';
import { routes } from '@/app/router/routes';
import { useAuth } from '@/app/providers/AuthProvider';
import {
  Film,
  Layout,
  Ticket,
  TicketPlus,
  ScanLine,
  FileText,
  Users,
  LogOut,
  BarChart3,
  Building2,
  LayoutDashboard,
  DoorOpen,
} from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles?: string[];
}

const ALL_ROLES = ['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR', 'ACCESS_OPERATOR'];
const TAQUILLA_ROLES = ['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR'];

/** Navegación operativa: solo lo que el trabajador necesita. */
const operationalItems: NavItem[] = [
  { label: 'Registro de entradas', href: routes.registro, icon: <TicketPlus size={18} />, roles: TAQUILLA_ROLES },
  { label: 'Entradas online', href: routes.ticketImport, icon: <FileText size={18} />, roles: TAQUILLA_ROLES },
  { label: 'Revisión OCR', href: routes.ocrReview, icon: <ScanLine size={18} />, roles: TAQUILLA_ROLES },
  { label: 'Asistencia y conteo', href: routes.attendance, icon: <DoorOpen size={18} />, roles: ALL_ROLES },
];

/** Configuración técnica: fuera del flujo operativo, solo ADMIN. */
const adminItems: NavItem[] = [
  { label: 'Panel', href: routes.dashboard, icon: <LayoutDashboard size={18} /> },
  { label: 'Sedes', href: routes.branches, icon: <Building2 size={18} /> },
  { label: 'Salas', href: routes.rooms, icon: <Layout size={18} /> },
  { label: 'Películas', href: routes.movies, icon: <Film size={18} /> },
  { label: 'Funciones', href: routes.showtimes, icon: <Ticket size={18} /> },
  { label: 'Reportes', href: routes.reports, icon: <BarChart3 size={18} /> },
  { label: 'Usuarios', href: routes.users, icon: <Users size={18} /> },
];

const roleLabels: Record<string, string> = {
  ADMIN: 'Administrador',
  SUPERVISOR: 'Supervisor',
  TICKET_OPERATOR: 'Operador de boletería',
  ACCESS_OPERATOR: 'Operador de acceso',
};

export const Sidebar = () => {
  const { session, signOut } = useAuth();

  if (!session) {
    return null;
  }

  const canSee = (item: NavItem): boolean => {
    if (!item.roles) {
      return true;
    }
    return item.roles.includes(session.role);
  };

  const isAdmin = session.role === 'ADMIN';

  const renderItem = (item: NavItem) => (
    <NavLink
      key={item.href}
      to={item.href}
      className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
    >
      {item.icon}
      {item.label}
    </NavLink>
  );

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

      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        {operationalItems.filter(canSee).map(renderItem)}

        {isAdmin && (
          <>
            <div className="px-3 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-widest text-cinema-secondary/70">
              Configuración
            </div>
            {adminItems.map(renderItem)}
          </>
        )}
      </nav>

      <div className="p-4 border-t border-cinema-secondary/10">
        <div className="flex items-center gap-2 px-3 py-2 text-xs text-cinema-secondary">
          <span className="w-2 h-2 rounded-full bg-cinema-success" />
          <span className="truncate">{session.email}</span>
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
