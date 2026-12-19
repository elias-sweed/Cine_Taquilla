import { getSupabaseClient } from '../../supabase/client';
import { DomainError } from '../../../domain/shared/errors/DomainError';
import type {
  CheckInResultRow,
  ShowtimeSummaryRow,
} from '../../../application/shared/types/TicketTypes';

interface SummaryDbRow {
  showtime_id: string;
  show_date: string;
  show_time: string;
  room_id: string;
  room_number: string;
  movie_id: string;
  movie_title: string;
  tickets_registered: number;
  entries_registered: number;
  checked_in: number;
  pending: number;
}

interface AttendanceDbRow {
  id: string;
  ticket_id: string;
  ticket_seat_id: string | null;
  showtime_id: string;
  checked_in_at: string;
  checked_in_by: string;
}

const mapAttendance = (row: AttendanceDbRow): CheckInResultRow => ({
  id: row.id,
  ticketId: row.ticket_id,
  ticketSeatId: row.ticket_seat_id,
  showtimeId: row.showtime_id,
  checkedInAt: row.checked_in_at,
  checkedInBy: row.checked_in_by,
});

export class SupabaseAttendanceRepository {
  /** Resumen por función para una fecha: registradas, ingresaron, pendientes. */
  async getShowtimeSummary(date: string): Promise<ShowtimeSummaryRow[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('v_showtime_summary')
      .select('*')
      .eq('show_date', date)
      .order('show_time', { ascending: true });
    if (error) {throw new DomainError('ATTENDANCE_SUMMARY_ERROR', error.message);}
    return ((data ?? []) as SummaryDbRow[]).map((row) => ({
      showtimeId: row.showtime_id,
      showDate: row.show_date,
      showTime: row.show_time,
      roomId: row.room_id,
      roomNumber: row.room_number,
      movieId: row.movie_id,
      movieTitle: row.movie_title,
      ticketsRegistered: row.tickets_registered,
      entriesRegistered: row.entries_registered,
      checkedIn: row.checked_in,
      pending: row.pending,
    }));
  }

  /**
   * Registra el ingreso de forma atómica (RPC check_in_ticket):
   * - sin seatIds: ingresa el ticket completo (o todos sus asientos pendientes)
   * - con seatIds: ingresa solo esos asientos (asistencia parcial)
   * Un ingreso duplicado lanza DomainError DUPLICATE_CHECK_IN.
   */
  async checkIn(ticketId: string, seatIds?: string[]): Promise<CheckInResultRow[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.rpc('check_in_ticket', {
      p_ticket_id: ticketId,
      p_seat_ids: seatIds ?? null,
    });
    if (error) {
      if (error.code === '23505') {
        throw new DomainError('DUPLICATE_CHECK_IN', 'Esta entrada ya fue registrada como ingreso');
      }
      throw new DomainError('CHECK_IN_ERROR', error.message);
    }
    return ((data ?? []) as AttendanceDbRow[]).map(mapAttendance);
  }

  /** Ingresos registrados de un ticket (para saber qué asientos ya entraron). */
  async findCheckedInByTicket(ticketId: string): Promise<CheckInResultRow[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('attendance_records')
      .select('id, ticket_id, ticket_seat_id, showtime_id, checked_in_at, checked_in_by')
      .eq('ticket_id', ticketId);
    if (error) {throw new DomainError('ATTENDANCE_FETCH_ERROR', error.message);}
    return ((data ?? []) as AttendanceDbRow[]).map(mapAttendance);
  }
}
