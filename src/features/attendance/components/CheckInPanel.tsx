import { useRef, useState } from 'react';
import { Search, DoorOpen, CheckCircle2, Ticket as TicketIcon } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { SpinnerArc, SuccessPop } from '@/shared/components/animations';
import { SupabaseTicketRepository } from '@/infrastructure/repositories/supabase/SupabaseTicketRepository';
import { SupabaseAttendanceRepository } from '@/infrastructure/repositories/supabase/SupabaseAttendanceRepository';
import { SupabaseShowtimeRepository } from '@/infrastructure/repositories/supabase/SupabaseShowtimeRepository';
import type { TicketWithSeats } from '@/application/shared/types/TicketTypes';
import type { ShowtimeDTO } from '@/application/shared/types/CinemaTypes';
import { formatTime } from '@/shared/utils/dates';

const ticketRepo = new SupabaseTicketRepository();
const attendanceRepo = new SupabaseAttendanceRepository();
const showtimeRepo = new SupabaseShowtimeRepository();

interface CheckInPanelProps {
  canCheckIn: boolean;
  onCheckedIn?: () => void;
}

export const CheckInPanel = ({ canCheckIn, onCheckedIn }: CheckInPanelProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [term, setTerm] = useState('');
  const [searching, setSearching] = useState(false);
  const [ticket, setTicket] = useState<TicketWithSeats | null>(null);
  const [showtime, setShowtime] = useState<ShowtimeDTO | null>(null);
  const [checkedSeatIds, setCheckedSeatIds] = useState<string[]>([]);
  const [ticketCheckedIn, setTicketCheckedIn] = useState(false);
  const [checkingSeatId, setCheckingSeatId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadTicket = async (id: string, showtimeId: string) => {
    const [foundShowtime, records] = await Promise.all([
      showtimeRepo.getById(showtimeId),
      attendanceRepo.findCheckedInByTicket(id),
    ]);
    setShowtime(foundShowtime);
    setCheckedSeatIds(records.map((r) => r.ticketSeatId).filter((v): v is string => v !== null));
    setTicketCheckedIn(records.some((r) => r.ticketSeatId === null));
  };

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = term.trim();
    if (!value) {
      return;
    }
    setSearching(true);
    setError(null);
    setSuccess(null);
    setTicket(null);
    try {
      const found = await ticketRepo.findWithSeatsByNumberOrCode(value);
      if (!found) {
        setError(`No se encontró ninguna entrada con «${value}».`);
        return;
      }
      setTicket(found);
      await loadTicket(found.id, found.showtimeId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al buscar la entrada');
    } finally {
      setSearching(false);
    }
  };

  const handleCheckIn = async (seatId?: string) => {
    if (!ticket) {
      return;
    }
    setCheckingSeatId(seatId ?? 'ALL');
    setError(null);
    setSuccess(null);
    try {
      await attendanceRepo.checkIn(ticket.id, seatId ? [seatId] : undefined);
      setSuccess(seatId ? `Ingreso registrado (asiento)` : 'Ingreso registrado');
      await loadTicket(ticket.id, ticket.showtimeId);
      onCheckedIn?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar el ingreso');
    } finally {
      setCheckingSeatId(null);
    }
  };

  const pendingSeats = ticket ? ticket.seats.filter((s) => !checkedSeatIds.includes(s.id) && !s.isCheckedIn) : [];
  const hasSeats = (ticket?.seats.length ?? 0) > 0;
  const allChecked = ticket
    ? hasSeats
      ? pendingSeats.length === 0
      : ticketCheckedIn
    : false;

  return (
    <section className="rounded-xl border border-cinema-secondary/20 bg-cinema-card p-6 space-y-4">
      <div className="flex items-center gap-2">
        <DoorOpen className="w-5 h-5 text-cinema-success" />
        <h2 className="text-lg font-bold text-white">Registrar ingreso</h2>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <Input
          ref={inputRef}
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Número de ticket o código de compra…"
          autoComplete="off"
          className="font-mono"
        />
        <Button type="submit" disabled={searching}>
          {searching ? <SpinnerArc size={16} /> : <Search size={16} />}
          Buscar
        </Button>
      </form>

      {error && <p className="text-sm text-cinema-error">{error}</p>}
      {success && <SuccessPop message={success} />}

      {ticket && (
        <div className="rounded-lg border border-cinema-secondary/15 bg-cinema-dark/40 p-4 space-y-3 cc-fade-up">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="inline-flex items-center gap-1 font-mono text-white">
              <TicketIcon className="w-4 h-4 text-cinema-primary" />
              {ticket.ticketNumber ?? ticket.externalCode ?? ticket.id.slice(0, 8)}
            </span>
            <span className="text-xs text-cinema-secondary">
              {ticket.sourceType === 'PHYSICAL' ? 'Física' : 'Online'} · {ticket.quantity} entrada(s)
            </span>
            {showtime && (
              <span className="text-xs text-cinema-secondary">
                {showtime.movieTitle} · Sala {showtime.roomNumber} · {formatTime(showtime.showTime)}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                allChecked
                  ? 'bg-cinema-success/10 text-cinema-success border border-cinema-success/20'
                  : 'bg-cinema-warning/10 text-cinema-warning border border-cinema-warning/20'
              }`}
            >
              {allChecked ? 'Ingreso completo' : `${pendingSeats.length || ticket.quantity} pendiente(s)`}
            </span>
          </div>

          {hasSeats ? (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {ticket.seats.map((seat) => {
                  const entered = seat.isCheckedIn || checkedSeatIds.includes(seat.id);
                  return (
                    <span
                      key={seat.id}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs ${
                        entered
                          ? 'border-cinema-success/30 bg-cinema-success/10 text-cinema-success'
                          : 'border-cinema-secondary/20 bg-cinema-card text-white'
                      }`}
                    >
                      {entered && <CheckCircle2 className="w-3 h-3" />}
                      {seat.seatCode}
                      {!entered && canCheckIn && (
                        <button
                          onClick={() => void handleCheckIn(seat.id)}
                          disabled={checkingSeatId !== null}
                          className="ml-1 text-cinema-primary hover:text-cinema-primary/80 disabled:opacity-50"
                          aria-label={`Ingresar asiento ${seat.seatCode}`}
                        >
                          {checkingSeatId === seat.id ? <SpinnerArc size={12} /> : 'Ingresar'}
                        </button>
                      )}
                    </span>
                  );
                })}
              </div>
              {canCheckIn && pendingSeats.length > 0 && (
                <Button size="sm" variant="success" onClick={() => void handleCheckIn()} disabled={checkingSeatId !== null}>
                  {checkingSeatId === 'ALL' ? <SpinnerArc size={14} /> : <DoorOpen size={14} />}
                  Ingresar todos ({pendingSeats.length})
                </Button>
              )}
            </div>
          ) : (
            canCheckIn &&
            !ticketCheckedIn && (
              <Button size="sm" variant="success" onClick={() => void handleCheckIn()} disabled={checkingSeatId !== null}>
                {checkingSeatId ? <SpinnerArc size={14} /> : <DoorOpen size={14} />}
                Registrar ingreso
              </Button>
            )
          )}

          {!canCheckIn && (
            <p className="text-xs text-cinema-secondary">
              Tu rol no permite registrar ingresos (solo consulta).
            </p>
          )}
        </div>
      )}
    </section>
  );
};
