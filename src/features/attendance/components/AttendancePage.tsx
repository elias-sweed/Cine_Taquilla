import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, BarChart3 } from 'lucide-react';
import { Input } from '@/shared/components/ui/input';
import { SkeletonShimmer } from '@/shared/components/animations';
import { CheckInPanel } from './CheckInPanel';
import { SupabaseAttendanceRepository } from '@/infrastructure/repositories/supabase/SupabaseAttendanceRepository';
import { useAuth } from '@/shared/hooks/useAuth';
import { canManageAccess } from '@/domain/shared/types/UserRole';
import type { UserRole } from '@/domain/shared/types/UserRole';
import type { ShowtimeSummaryRow } from '@/application/shared/types/TicketTypes';
import { formatTime, todayLocalIsoDate } from '@/shared/utils/dates';

const attendanceRepo = new SupabaseAttendanceRepository();

export const AttendancePage = () => {
  const { session } = useAuth();
  const [date, setDate] = useState(todayLocalIsoDate());
  const [rows, setRows] = useState<ShowtimeSummaryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setRows(await attendanceRepo.getShowtimeSummary(date));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar la asistencia');
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    void load();
  }, [load]);

  const role = (session?.role ?? 'ACCESS_OPERATOR') as UserRole;
  const canCheckIn = canManageAccess(role);

  const roomTotals = useMemo(() => {
    const acc: Record<string, { entries: number; checked: number; pending: number }> = {};
    for (const row of rows) {
      const prev = acc[row.roomNumber] ?? { entries: 0, checked: 0, pending: 0 };
      acc[row.roomNumber] = {
        entries: prev.entries + row.entriesRegistered,
        checked: prev.checked + row.checkedIn,
        pending: prev.pending + row.pending,
      };
    }
    return acc;
  }, [rows]);

  const dayTotals = useMemo(() => {
    return rows.reduce(
      (acc, row) => ({
        entries: acc.entries + row.entriesRegistered,
        checked: acc.checked + row.checkedIn,
        pending: acc.pending + row.pending,
      }),
      { entries: 0, checked: 0, pending: 0 }
    );
  }, [rows]);

  return (
    <div className="page-container space-y-6 cc-fade-up">
      <div className="section-header">
        <div>
          <h1 className="section-title">Asistencia y conteo</h1>
          <p className="section-subtitle">Entradas registradas, personas que ingresaron y pendientes.</p>
        </div>
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-cinema-secondary" />
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-44"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-cinema-error/10 border border-cinema-error/20 text-cinema-error text-sm">
          {error}
        </div>
      )}

      <CheckInPanel canCheckIn={canCheckIn} onCheckedIn={() => void load()} />

      <div className="grid grid-cols-3 gap-4">
        <div className="stat-card">
          <p className="stat-label">Registradas</p>
          <p className="stat-value">{dayTotals.entries}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Ingresaron</p>
          <p className="stat-value text-cinema-success">{dayTotals.checked}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Pendientes</p>
          <p className="stat-value text-cinema-warning">{dayTotals.pending}</p>
        </div>
      </div>

      {/* Conteo por sala */}
      <section className="rounded-xl border border-cinema-secondary/20 bg-cinema-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-cinema-primary" />
          <h2 className="text-lg font-bold text-white">Conteo por sala</h2>
        </div>
        {loading ? (
          <SkeletonShimmer className="h-24" />
        ) : Object.keys(roomTotals).length === 0 ? (
          <p className="text-sm text-cinema-secondary">Sin datos para la fecha seleccionada.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {Object.entries(roomTotals)
              .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
              .map(([room, data]) => (
                <div key={room} className="rounded-lg border border-cinema-secondary/10 bg-cinema-dark/40 p-3 text-center">
                  <p className="text-xs font-medium uppercase tracking-wider text-cinema-secondary">Sala {room}</p>
                  <p className="mt-1 text-xl font-bold text-white">{data.entries}</p>
                  <p className="text-[11px] text-cinema-success">{data.checked} ingresaron</p>
                  <p className="text-[11px] text-cinema-warning">{data.pending} pendientes</p>
                </div>
              ))}
          </div>
        )}
      </section>

      {/* Detalle por función */}
      <section className="rounded-xl border border-cinema-secondary/20 bg-cinema-card p-6">
        <h2 className="text-lg font-bold text-white mb-4">Funciones del día</h2>
        {loading ? (
          <SkeletonShimmer className="h-32" />
        ) : rows.length === 0 ? (
          <p className="text-sm text-cinema-secondary">No hay funciones para esta fecha.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-cinema-secondary/10">
                  <th className="pb-2 text-xs font-medium text-cinema-secondary uppercase">Hora</th>
                  <th className="pb-2 text-xs font-medium text-cinema-secondary uppercase">Película</th>
                  <th className="pb-2 text-xs font-medium text-cinema-secondary uppercase">Sala</th>
                  <th className="pb-2 text-xs font-medium text-cinema-secondary uppercase text-right">Registradas</th>
                  <th className="pb-2 text-xs font-medium text-cinema-secondary uppercase text-right">Ingresaron</th>
                  <th className="pb-2 text-xs font-medium text-cinema-secondary uppercase text-right">Pendientes</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.showtimeId} className="border-b border-cinema-secondary/5">
                    <td className="py-2 font-mono text-cinema-primary">{formatTime(row.showTime)}</td>
                    <td className="py-2 text-white">{row.movieTitle}</td>
                    <td className="py-2 text-cinema-secondary">{row.roomNumber}</td>
                    <td className="py-2 text-right text-cinema-secondary">{row.entriesRegistered}</td>
                    <td className="py-2 text-right text-cinema-success">{row.checkedIn}</td>
                    <td className="py-2 text-right text-cinema-warning">{row.pending}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
