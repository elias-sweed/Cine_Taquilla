import { useState, useEffect } from 'react';
import { LayoutDashboard, Film, Layout, Ticket, Users, CheckCircle2, Building2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/states/Skeleton';
import { EmptyState } from '@/shared/components/states/EmptyState';
import { useAuth } from '@/shared/hooks/useAuth';
import { getSupabaseClient, isSupabaseConfigured } from '@/infrastructure/supabase/client';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
}

const StatCard = ({ title, value, icon, subtitle, trend }: StatCardProps) => {
  const trendColors: Record<'up' | 'down' | 'neutral', string> = {
    up: 'text-cinema-success',
    down: 'text-cinema-error',
    neutral: 'text-cinema-secondary',
  };

  return (
    <Card className="stat-card">
      <div className="flex items-center justify-between">
        <div>
          <p className="stat-label">{title}</p>
          <p className="stat-value">{value}</p>
          {subtitle && <p className="text-xs text-cinema-secondary mt-1">{subtitle}</p>}
        </div>
        <div className="w-10 h-10 rounded-lg bg-cinema-primary/10 flex items-center justify-center text-cinema-primary">
          {icon}
        </div>
      </div>
      {trend && (
        <p className={`text-xs mt-2 font-medium ${trendColors[trend]}`}>
          {trend === 'up' ? '↑ Positivo' : trend === 'down' ? '↓ Negativo' : 'Sin cambios'}
        </p>
      )}
    </Card>
  );
};

export const DashboardPage = () => {
  const { session, isConfigured } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<{
    branches: number;
    rooms: number;
    movies: number;
    showtimesToday: number;
    ticketsRegistered: number;
    attendanceCheckedIn: number;
  }>({
    branches: 0,
    rooms: 0,
    movies: 0,
    showtimesToday: 0,
    ticketsRegistered: 0,
    attendanceCheckedIn: 0,
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadStats = async () => {
      if (!isConfigured) {
        setLoading(false);
        return;
      }
      try {
        const supabase = getSupabaseClient();
        const today = new Date().toISOString().split('T')[0];

        const [branchesResult, roomsResult, moviesResult, showtimesResult, ticketsResult, attendanceResult] =
          await Promise.all([
            supabase.from('branches').select('*', { count: 'exact', head: true }),
            supabase.from('rooms').select('*', { count: 'exact', head: true }),
            supabase.from('movies').select('*', { count: 'exact', head: true }),
            supabase.from('showtimes').select('*', { count: 'exact', head: true }).eq('show_date', today),
            supabase.from('tickets').select('*', { count: 'exact', head: true }),
            supabase.from('attendance_records').select('*', { count: 'exact', head: true }),
          ]);

        setStats({
          branches: branchesResult.count ?? 0,
          rooms: roomsResult.count ?? 0,
          movies: moviesResult.count ?? 0,
          showtimesToday: showtimesResult.count ?? 0,
          ticketsRegistered: ticketsResult.count ?? 0,
          attendanceCheckedIn: attendanceResult.count ?? 0,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar estadísticas');
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [isConfigured]);

  if (!isConfigured) {
    return null;
  }

  if (loading) {
    return (
      <div className="page-container">
        <h1 className="section-title">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="section-header">
        <div>
          <h1 className="section-title">Dashboard</h1>
          <p className="section-subtitle">
            Resumen de operaciones — {new Date().toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cinema-success" />
          <span className="text-xs text-cinema-secondary">Sistema en línea</span>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-cinema-error/10 border border-cinema-error/20 text-cinema-error text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <StatCard title="Salas configuradas" value={stats.rooms} icon={<Layout size={20} />} />
        <StatCard title="Películas activas" value={stats.movies} icon={<Film size={20} />} />
        <StatCard title="Funciones programadas" value={stats.showtimesToday} icon={<Ticket size={20} />} subtitle="Hoy" />
        <StatCard title="Entradas registradas" value={stats.ticketsRegistered} icon={<Users size={20} />} />
        <StatCard title="Asistencia registrada" value={stats.attendanceCheckedIn} icon={<CheckCircle2 size={20} />} />
        <StatCard title="Sedes" value={stats.branches} icon={<Building2 size={20} />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="stat-card">
          <CardHeader>
            <CardTitle>Estado de salas</CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState title="Sin salas configuradas" description="Configura las salas desde el menú Configuración del cine > Salas." />
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardHeader>
            <CardTitle>Funciones del día</CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState title="Sin funciones programadas hoy" description="Programa funciones desde Configuración del cine > Funciones." />
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardHeader>
            <CardTitle>Actividad reciente</CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState title="Sin actividad reciente" description="La actividad se mostrará una vez que se registren tickets e ingresos." />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

