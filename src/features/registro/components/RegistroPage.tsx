import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Ticket,
  Plus,
  Clock,
  Search,
  CheckCircle2,
  Users,
  FileText,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { useToast } from '@/shared/components/ui/toast';
import { SuccessPop, SkeletonShimmer, SpinnerArc } from '@/shared/components/animations';
import { isSupabaseConfigured } from '@/infrastructure/supabase/client';
import { SupabaseShowtimeRepository } from '@/infrastructure/repositories/supabase/SupabaseShowtimeRepository';
import { SupabaseTicketRepository } from '@/infrastructure/repositories/supabase/SupabaseTicketRepository';
import { SupabaseAttendanceRepository } from '@/infrastructure/repositories/supabase/SupabaseAttendanceRepository';
import type { ShowtimeDTO } from '@/application/shared/types/CinemaTypes';
import type {
  RegisteredTicketRow,
  ShowtimeSummaryRow,
  TodayTotals,
} from '@/application/shared/types/TicketTypes';
import { dayRangeIso, formatTime, todayLocalIsoDate } from '@/shared/utils/dates';
import { parseSeatsInput } from '@/shared/utils/seats';
import { useNavigate } from 'react-router-dom';
import { routes } from '@/app/router/routes';

const showtimeRepo = new SupabaseShowtimeRepository();
const ticketRepo = new SupabaseTicketRepository();
const attendanceRepo = new SupabaseAttendanceRepository();

const EMPTY_TOTALS: TodayTotals = { physicalEntries: 0, onlineEntries: 0, checkedIn: 0, pending: 0 };

export const RegistroPage = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const today = todayLocalIsoDate();
  const [showtimes, setShowtimes] = useState<ShowtimeDTO[]>([]);
  const [summary, setSummary] = useState<ShowtimeSummaryRow[]>([]);
  const [totals, setTotals] = useState<TodayTotals>(EMPTY_TOTALS);
  const [recent, setRecent] = useState<RegisteredTicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Formulario rápido
  const numberRef = useRef<HTMLInputElement>(null);
  const [ticketNumber, setTicketNumber] = useState('');
  const [showtimeId, setShowtimeId] = useState('');
  const [seatsInput, setSeatsInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    try {
      setError(null);
      const { startIso, endIso } = dayRangeIso(today);
      const [showtimesData, summaryData, totalsData, recentData] = await Promise.all([
        showtimeRepo.getByDate(today),
        attendanceRepo.getShowtimeSummary(today),
        ticketRepo.getTodayTotals(startIso, endIso),
        ticketRepo.findRecentByRange(startIso, endIso, 8),
      ]);
      setShowtimes(showtimesData);
      setSummary(summaryData);
      setTotals(totalsData);
      setRecent(recentData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  }, [today]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!loading) {
      numberRef.current?.focus();
    }
  }, [loading]);

  useEffect(() => {
    if (!showtimeId && showtimes.length > 0) {
      setShowtimeId(showtimes[0]?.id ?? '');
    }
  }, [showtimes, showtimeId]);

  useEffect(() => {
    if (!successMessage) {
      return;
    }
    const timer = setTimeout(() => setSuccessMessage(null), 2500);
    return () => clearTimeout(timer);
  }, [successMessage]);

  const selectedShowtime = showtimes.find((s) => s.id === showtimeId) ?? null;

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const number = ticketNumber.trim().toUpperCase();
    if (!number) {
      setFormError('Ingresa el número del ticket.');
      numberRef.current?.focus();
      return;
    }
    if (!showtimeId) {
      setFormError('Selecciona la función correspondiente.');
      return;
    }

    setSaving(true);
    try {
      if (await ticketRepo.existsByNumber(number)) {
        setFormError(`El ticket ${number} ya fue registrado.`);
        return;
      }
      const seats = parseSeatsInput(seatsInput);
      await ticketRepo.registerTicket({
        showtimeId,
        ticketNumber: number,
        sourceType: 'PHYSICAL',
        seats,
      });
      setSuccessMessage(`Ticket ${number} registrado`);
      setTicketNumber('');
      setSeatsInput('');
      await loadData();
      numberRef.current?.focus();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al registrar el ticket';
      if (message.toLowerCase().includes('duplicad') || message.toLowerCase().includes('ya fue')) {
        setFormError(message);
      } else {
        showToast({ type: 'error', title: 'Error al registrar', message });
      }
    } finally {
      setSaving(false);
      numberRef.current?.focus();
    }
  };

  const roomSummary = summary.reduce<Record<string, { entries: number; checked: number; pending: number }>>(
    (acc, row) => {
      const key = row.roomNumber;
      const prev = acc[key] ?? { entries: 0, checked: 0, pending: 0 };
      acc[key] = {
        entries: prev.entries + row.entriesRegistered,
        checked: prev.checked + row.checkedIn,
        pending: prev.pending + row.pending,
      };
      return acc;
    },
    {}
  );

  if (loading) {
    return (
      <div className="page-container space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonShimmer key={i} className="h-24" />
          ))}
        </div>
        <SkeletonShimmer className="h-48" />
        <SkeletonShimmer className="h-40" />
      </div>
    );
  }

  return (
    <div className="page-container space-y-6 cc-fade-up">
      {error && (
        <div className="p-4 rounded-lg bg-cinema-error/10 border border-cinema-error/20 text-cinema-error text-sm flex items-center justify-between gap-4">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void loadData()}>
            Reintentar
          </Button>
        </div>
      )}

      {/* Resumen del día */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <p className="stat-label">Físicas hoy</p>
          <p className="stat-value">{totals.physicalEntries}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Online hoy</p>
          <p className="stat-value">{totals.onlineEntries}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Ingresaron</p>
          <p className="stat-value text-cinema-success">{totals.checkedIn}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Pendientes</p>
          <p className="stat-value text-cinema-warning">{totals.pending}</p>
        </div>
      </div>

      {/* Registro rápido */}
      <section className="rounded-xl border border-cinema-secondary/20 bg-cinema-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Ticket className="w-5 h-5 text-cinema-primary" />
          <h2 className="text-lg font-bold text-white">Registrar entrada física</h2>
        </div>

        <form onSubmit={handleRegister} className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-4 space-y-1">
            <label className="text-xs font-medium text-cinema-secondary" htmlFor="ticket-number">
              Número del ticket
            </label>
            <Input
              id="ticket-number"
              ref={numberRef}
              value={ticketNumber}
              onChange={(e) => setTicketNumber(e.target.value)}
              placeholder="03-B511-30851"
              autoComplete="off"
              className="text-lg font-mono tracking-wide"
            />
          </div>
          <div className="lg:col-span-4 space-y-1">
            <label className="text-xs font-medium text-cinema-secondary" htmlFor="showtime-select">
              Función
            </label>
            <select
              id="showtime-select"
              value={showtimeId}
              onChange={(e) => setShowtimeId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">Selecciona una función…</option>
              {showtimes.map((s) => (
                <option key={s.id} value={s.id}>
                  {formatTime(s.showTime)} · Sala {s.roomNumber ?? '-'} · {s.movieTitle ?? 'Película'}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3 space-y-1">
            <label className="text-xs font-medium text-cinema-secondary" htmlFor="seats-input">
              Asientos (opcional)
            </label>
            <Input
              id="seats-input"
              value={seatsInput}
              onChange={(e) => setSeatsInput(e.target.value)}
              placeholder="H08, H09"
              autoComplete="off"
            />
          </div>
          <div className="lg:col-span-1">
            <Button type="submit" disabled={saving} className="w-full" aria-label="Registrar ticket">
              {saving ? <SpinnerArc size={18} /> : <Plus size={18} />}
            </Button>
          </div>
        </form>

        {selectedShowtime && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-cinema-secondary">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" /> {formatTime(selectedShowtime.showTime)}
            </span>
            <span>Película: <span className="text-white">{selectedShowtime.movieTitle ?? '-'}</span></span>
            <span>Sala: <span className="text-white">{selectedShowtime.roomNumber ?? '-'}</span></span>
            <span>Fecha: <span className="text-white">{selectedShowtime.showDate}</span></span>
          </div>
        )}

        <div className="mt-3 min-h-[28px]">
          {formError && <p className="text-sm text-cinema-error">{formError}</p>}
          {successMessage && <SuccessPop message={successMessage} />}
          {!formError && !successMessage && (
            <p className="text-xs text-cinema-secondary">
              Presiona Enter para registrar y seguir con el siguiente ticket.
            </p>
          )}
        </div>
      </section>

      {/* Accesos rápidos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => navigate(routes.ticketImport)}
          className="stat-card text-left flex items-center gap-4 hover:border-cinema-primary/40"
        >
          <FileText className="w-6 h-6 text-cinema-primary" />
          <div>
            <p className="font-semibold text-white">Importar entradas online</p>
            <p className="text-xs text-cinema-secondary">Fotografías de comprobantes</p>
          </div>
        </button>
        <button
          onClick={() => navigate(routes.attendance)}
          className="stat-card text-left flex items-center gap-4 hover:border-cinema-primary/40"
        >
          <BarChart3 className="w-6 h-6 text-cinema-success" />
          <div>
            <p className="font-semibold text-white">Consultar asistencia</p>
            <p className="text-xs text-cinema-secondary">Conteo por sala y función</p>
          </div>
        </button>
        <button
          onClick={() => navigate(routes.ocrReview)}
          className="stat-card text-left flex items-center gap-4 hover:border-cinema-primary/40"
        >
          <Search className="w-6 h-6 text-cinema-accent" />
          <div>
            <p className="font-semibold text-white">Revisión pendiente</p>
            <p className="text-xs text-cinema-secondary">Comprobantes por confirmar</p>
          </div>
        </button>
      </div>

      {/* Conteo por sala */}
      <section className="rounded-xl border border-cinema-secondary/20 bg-cinema-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-cinema-primary" />
          <h2 className="text-lg font-bold text-white">Conteo por sala (hoy)</h2>
        </div>
        {Object.keys(roomSummary).length === 0 ? (
          <p className="text-sm text-cinema-secondary">Aún no hay entradas registradas para hoy.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-cinema-secondary/10">
                  <th className="pb-2 text-xs font-medium text-cinema-secondary uppercase">Sala</th>
                  <th className="pb-2 text-xs font-medium text-cinema-secondary uppercase text-right">Registradas</th>
                  <th className="pb-2 text-xs font-medium text-cinema-secondary uppercase text-right">Ingresaron</th>
                  <th className="pb-2 text-xs font-medium text-cinema-secondary uppercase text-right">Pendientes</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(roomSummary)
                  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
                  .map(([room, data]) => (
                    <tr key={room} className="border-b border-cinema-secondary/5">
                      <td className="py-2 font-medium text-white">Sala {room}</td>
                      <td className="py-2 text-right text-cinema-secondary">{data.entries}</td>
                      <td className="py-2 text-right text-cinema-success">{data.checked}</td>
                      <td className="py-2 text-right text-cinema-warning">{data.pending}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Funciones del día */}
      <section className="rounded-xl border border-cinema-secondary/20 bg-cinema-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-cinema-primary" />
          <h2 className="text-lg font-bold text-white">Funciones de hoy</h2>
        </div>
        {showtimes.length === 0 ? (
          <p className="text-sm text-cinema-secondary">No hay funciones programadas para hoy.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {showtimes.map((s) => {
              const row = summary.find((r) => r.showtimeId === s.id);
              return (
                <div key={s.id} className="rounded-lg border border-cinema-secondary/10 bg-cinema-dark/40 p-3">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-white text-sm">{s.movieTitle ?? 'Película'}</p>
                    <span className="text-xs text-cinema-primary font-mono">{formatTime(s.showTime)}</span>
                  </div>
                  <p className="text-xs text-cinema-secondary mt-0.5">Sala {s.roomNumber ?? '-'}</p>
                  <div className="mt-2 flex items-center gap-3 text-xs">
                    <span className="text-cinema-secondary">Reg: <span className="text-white">{row?.entriesRegistered ?? 0}</span></span>
                    <span className="text-cinema-secondary">In: <span className="text-cinema-success">{row?.checkedIn ?? 0}</span></span>
                    <span className="text-cinema-secondary">Pend: <span className="text-cinema-warning">{row?.pending ?? 0}</span></span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Últimos registros */}
      <section className="rounded-xl border border-cinema-secondary/20 bg-cinema-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle2 className="w-5 h-5 text-cinema-primary" />
          <h2 className="text-lg font-bold text-white">Últimos registros</h2>
        </div>
        {recent.length === 0 ? (
          <p className="text-sm text-cinema-secondary">Sin registros todavía.</p>
        ) : (
          <ul className="divide-y divide-cinema-secondary/10 text-sm">
            {recent.map((r) => (
              <li key={r.id} className="py-2 flex items-center justify-between gap-3">
                <span className="font-mono text-white">
                  {r.ticket_number ?? r.external_code ?? r.id.slice(0, 8)}
                </span>
                <span className="text-xs text-cinema-secondary">
                  {r.source_type === 'PHYSICAL' ? 'Física' : 'Online'} · {r.quantity} entrada(s) ·{' '}
                  {new Date(r.created_at).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
