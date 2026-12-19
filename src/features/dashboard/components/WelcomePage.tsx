import { Link } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button';
import { LayoutDashboard, Film, Layout, Ticket, Scan, FileText } from 'lucide-react';

interface FeatureItem {
  label: string;
  description: string;
  href: string;
  icon: React.ReactNode;
}

const features: FeatureItem[] = [
  {
    label: 'Dashboard',
    description: 'Estado de las seis salas y asistencia',
    href: '/dashboard',
    icon: <LayoutDashboard size={20} />,
  },
  {
    label: 'Películas',
    description: 'Gestión de cartelera',
    href: '/movies',
    icon: <Film size={20} />,
  },
  {
    label: 'Salas',
    description: 'Configuración de salas y capacidad',
    href: '/rooms',
    icon: <Layout size={20} />,
  },
  {
    label: 'Funciones',
    description: 'Programación de funciones',
    href: '/showtimes',
    icon: <Ticket size={20} />,
  },
  {
    label: 'Tickets',
    description: 'Registro y consulta de tickets',
    href: '/tickets',
    icon: <Ticket size={20} />,
  },
  {
    label: 'Importar tickets',
    description: 'OCR y revisión de fotografías',
    href: '/ticket-import',
    icon: <FileText size={20} />,
  },
  {
    label: 'Control de acceso',
    description: 'Escaneo y registro de ingresos',
    href: '/access-control',
    icon: <Scan size={20} />,
  },
];

export const WelcomePage = () => {
  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="lg:w-1/3">
          <h1 className="text-3xl font-bold text-cinema-dark mb-4">CineControl</h1>
          <p className="text-cinema-secondary text-lg mb-6">
            Sistema inteligente de control de taquilla, tickets y asistencia para salas de cine.
          </p>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-cinema-primary/10 flex items-center justify-center text-cinema-primary">
                <LayoutDashboard size={16} />
              </div>
              <div>
                <h3 className="font-semibold">Control en tiempo real</h3>
                <p className="text-sm text-cinema-secondary">
                  Monitorea la asistencia de las seis salas al instante.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-cinema-primary/10 flex items-center justify-center text-cinema-primary">
                <Ticket size={16} />
              </div>
              <div>
                <h3 className="font-semibold">Tickets físicos y online</h3>
                <p className="text-sm text-cinema-secondary">
                  Registro unificado para boletería y compras por Internet.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-cinema-primary/10 flex items-center justify-center text-cinema-primary">
                <Scan size={16} />
              </div>
              <div>
                <h3 className="font-semibold">Control de acceso</h3>
                <p className="text-sm text-cinema-secondary">
                  Escaneo rápido de QR y búsqueda de tickets en taquilla.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:w-2/3 grid grid-cols-1 md:grid-cols-3 gap-4">
          {features.map((feature) => (
            <Button
              key={feature.href}
              asChild
              variant="outline"
              className="w-full h-48 flex flex-col items-center justify-center gap-3 text-left p-4 hover:bg-cinema-primary/5 transition-colors"
            >
              <Link to={feature.href}>
                <div className="w-10 h-10 rounded-lg bg-cinema-primary/10 flex items-center justify-center text-cinema-primary">
                  {feature.icon}
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">{feature.label}</h3>
                  <p className="text-xs text-cinema-secondary">{feature.description}</p>
                </div>
              </Link>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};
