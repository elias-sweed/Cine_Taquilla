import { getSupabaseClient } from '../../supabase/client';
import type { TicketRepository } from '../../../domain/interfaces/repositories/TicketRepository';
import { Ticket } from '../../../domain/entities/Ticket';
import { TicketSeat } from '../../../domain/entities/TicketSeat';
import { DomainError } from '../../../domain/shared/errors/DomainError';
import type { TicketStatus } from '../../../domain/shared/types/TicketStatus';
import type {
  RegisterTicketInput,
  RegisteredTicketRow,
  TodayTotals,
  TicketWithSeats,
  SeatRow,
} from '../../../application/shared/types/TicketTypes';

interface TicketDbRow {
  id: string;
  showtime_id: string;
  ticket_number: string | null;
  external_code: string | null;
  source_type: string;
  customer_name: string | null;
  quantity: number;
  status: string;
  ocr_confidence: number | null;
  ocr_raw_text: string | null;
  image_url: string | null;
  image_sha256: string | null;
  requires_review: boolean;
  review_notes: string | null;
  created_by: string | null;
  created_at: string | null;
  updated_at: string | null;
}

const mapDbTicketToDomain = (row: TicketDbRow): Ticket => {
  return Ticket.create({
    id: row.id,
    showtimeId: row.showtime_id,
    ticketNumber: row.ticket_number ?? row.external_code ?? `WEB-${row.id.slice(0, 8).toUpperCase()}`,
    externalCode: row.external_code ?? undefined,
    sourceType: row.source_type as 'PHYSICAL' | 'ONLINE',
    customerName: row.customer_name ?? undefined,
    quantity: row.quantity,
    status: row.status as TicketStatus,
    ocrConfidence: row.ocr_confidence ?? undefined,
    ocrRawText: row.ocr_raw_text ?? undefined,
    imageUrl: row.image_url ?? undefined,
    imageSha256: row.image_sha256 ?? undefined,
    requiresReview: row.requires_review,
    reviewNotes: row.review_notes ?? undefined,
    createdBy: row.created_by ?? undefined,
    createdAt: row.created_at ? new Date(row.created_at) : undefined,
    updatedAt: row.updated_at ? new Date(row.updated_at) : undefined,
  });
};

export class SupabaseTicketRepository implements TicketRepository {
  async findById(id: string): Promise<Ticket | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('id', id)
      .single();
    if (error) {
      if (error.code === 'PGRST116') {return null;}
      throw new DomainError('TICKET_FETCH_ERROR', error.message);
    }
    return mapDbTicketToDomain(data);
  }

  async findByNumber(ticketNumber: string): Promise<Ticket | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('ticket_number', ticketNumber)
      .single();
    if (error) {
      if (error.code === 'PGRST116') {return null;}
      throw new DomainError('TICKET_FETCH_ERROR', error.message);
    }
    return mapDbTicketToDomain(data);
  }

  async findByExternalCode(externalCode: string): Promise<Ticket | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('external_code', externalCode)
      .single();
    if (error) {
      if (error.code === 'PGRST116') {return null;}
      throw new DomainError('TICKET_FETCH_ERROR', error.message);
    }
    return mapDbTicketToDomain(data);
  }

  async findByShowtime(showtimeId: string): Promise<Ticket[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('showtime_id', showtimeId);
    if (error) {
      throw new DomainError('TICKET_FETCH_ERROR', error.message);
    }
    return (data ?? []).map(mapDbTicketToDomain);
  }

  async findByShowtimeAndStatus(
    showtimeId: string,
    status: string
  ): Promise<Ticket[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('showtime_id', showtimeId)
      .eq('status', status);
    if (error) {
      throw new DomainError('TICKET_FETCH_ERROR', error.message);
    }
    return (data ?? []).map(mapDbTicketToDomain);
  }

  async save(ticket: Ticket): Promise<Ticket> {
    const supabase = getSupabaseClient();
    const plain = ticket.toPlainObject();
    const { data, error } = await supabase
      .from('tickets')
      .upsert(plain, { onConflict: 'ticket_number,external_code' })
      .select()
      .single();
    if (error) {
      if (error.code === '23505') {
        throw new DomainError(
          'DUPLICATE_TICKET',
          `El ticket ya existe: ${plain.ticket_number} / ${plain.externalCode}`
        );
      }
      throw new DomainError('TICKET_SAVE_ERROR', error.message);
    }
    return mapDbTicketToDomain(data);
  }

  async saveMany(tickets: Ticket[]): Promise<Ticket[]> {
    if (tickets.length === 0) {return [];}
    const supabase = getSupabaseClient();
    const plain = tickets.map((t) => t.toPlainObject());
    const { data, error } = await supabase
      .from('tickets')
      .upsert(plain, { onConflict: 'ticket_number,external_code' })
      .select();
    if (error) {
      throw new DomainError('TICKET_SAVE_MANY_ERROR', error.message);
    }
    return (data ?? []).map(mapDbTicketToDomain);
  }

  async existsByNumber(ticketNumber: string): Promise<boolean> {
    const supabase = getSupabaseClient();
    const { count, error } = await supabase
      .from('tickets')
      .select('*', { count: 'exact', head: true })
      .eq('ticket_number', ticketNumber);
    if (error) {throw new DomainError('TICKET_EXISTS_ERROR', error.message);}
    return (count ?? 0) > 0;
  }

  async existsByExternalCode(externalCode: string): Promise<boolean> {
    const supabase = getSupabaseClient();
    const { count, error } = await supabase
      .from('tickets')
      .select('*', { count: 'exact', head: true })
      .eq('external_code', externalCode);
    if (error) {throw new DomainError('TICKET_EXISTS_ERROR', error.message);}
    return (count ?? 0) > 0;
  }

  // ==========================================
  // FASE 3 - Registro rápido y consultas
  // ==========================================

  /**
   * Registra un ticket y sus asientos en una sola transacción (RPC en PostgreSQL).
   * Lanza DomainError con código DUPLICATE_TICKET si el número/código ya existe.
   */
  async registerTicket(input: RegisterTicketInput): Promise<RegisteredTicketRow> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.rpc('register_ticket', {
      p_showtime_id: input.showtimeId,
      p_ticket_number: input.ticketNumber,
      p_external_code: input.externalCode ?? null,
      p_source_type: input.sourceType,
      p_customer_name: input.customerName ?? null,
      p_seats: input.seats,
      p_ocr_confidence: input.ocrConfidence ?? null,
      p_ocr_raw_text: input.ocrRawText ?? null,
      p_image_sha256: input.imageSha256 ?? null,
      p_requires_review: input.requiresReview ?? false,
    });
    if (error) {
      if (error.code === '23505') {
        throw new DomainError(
          'DUPLICATE_TICKET',
          'Este ticket ya fue registrado (número o código de compra duplicado)'
        );
      }
      throw new DomainError('TICKET_REGISTER_ERROR', error.message);
    }
    return data as RegisteredTicketRow;
  }

  /** Totales del día: entradas físicas/online registradas e ingresos confirmados. */
  async getTodayTotals(dayStartIso: string, dayEndIso: string): Promise<TodayTotals> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('tickets')
      .select('source_type, quantity')
      .gte('created_at', dayStartIso)
      .lt('created_at', dayEndIso)
      .not('status', 'in', '("CANCELLED","REJECTED")');
    if (error) {throw new DomainError('TICKET_FETCH_ERROR', error.message);}

    const physicalEntries = (data ?? [])
      .filter((r) => r.source_type === 'PHYSICAL')
      .reduce((acc, r) => acc + (r.quantity ?? 0), 0);
    const onlineEntries = (data ?? [])
      .filter((r) => r.source_type === 'ONLINE')
      .reduce((acc, r) => acc + (r.quantity ?? 0), 0);

    const { count: checkedIn, error: attendanceError } = await supabase
      .from('attendance_records')
      .select('*', { count: 'exact', head: true })
      .gte('checked_in_at', dayStartIso)
      .lt('checked_in_at', dayEndIso);
    if (attendanceError) {
      throw new DomainError('ATTENDANCE_FETCH_ERROR', attendanceError.message);
    }

    return {
      physicalEntries,
      onlineEntries,
      checkedIn: checkedIn ?? 0,
      pending: Math.max(physicalEntries + onlineEntries - (checkedIn ?? 0), 0),
    };
  }

  /** Últimos tickets registrados en el rango del día. */
  async findRecentByRange(dayStartIso: string, dayEndIso: string, limit = 8): Promise<RegisteredTicketRow[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('tickets')
      .select('id, showtime_id, ticket_number, external_code, source_type, customer_name, quantity, status, requires_review, created_by, created_at')
      .gte('created_at', dayStartIso)
      .lt('created_at', dayEndIso)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) {throw new DomainError('TICKET_FETCH_ERROR', error.message);}
    return (data ?? []) as RegisteredTicketRow[];
  }

  /** Busca un ticket por número físico o código de compra, con sus asientos. */
  async findWithSeatsByNumberOrCode(term: string): Promise<TicketWithSeats | null> {
    const supabase = getSupabaseClient();
    // Se eliminan caracteres que romperían el filtro `or` de PostgREST
    const cleaned = term.trim().replace(/[(),.%]/g, '');
    if (!cleaned) {
      return null;
    }
    const { data, error } = await supabase
      .from('tickets')
      .select('id, showtime_id, ticket_number, external_code, source_type, customer_name, quantity, status')
      .or(`ticket_number.ilike.${cleaned},external_code.ilike.${cleaned}`)
      .limit(1)
      .maybeSingle();
    if (error) {throw new DomainError('TICKET_FETCH_ERROR', error.message);}
    if (!data) {
      return null;
    }

    const { data: seats, error: seatsError } = await supabase
      .from('ticket_seats')
      .select('id, seat_code, is_checked_in')
      .eq('ticket_id', data.id)
      .order('seat_code', { ascending: true });
    if (seatsError) {throw new DomainError('SEAT_FETCH_ERROR', seatsError.message);}

    return {
      id: data.id,
      showtimeId: data.showtime_id,
      ticketNumber: data.ticket_number,
      externalCode: data.external_code,
      sourceType: data.source_type as 'PHYSICAL' | 'ONLINE',
      customerName: data.customer_name,
      quantity: data.quantity,
      status: data.status,
      seats: (seats ?? []).map((seat) => ({
        id: seat.id,
        seatCode: seat.seat_code,
        isCheckedIn: seat.is_checked_in,
      })) as SeatRow[],
    };
  }

  /** Verifica si ya existe un ticket con esa imagen importada (SHA-256). */
  async existsByImageSha(imageSha256: string): Promise<boolean> {
    const supabase = getSupabaseClient();
    const { count, error } = await supabase
      .from('tickets')
      .select('*', { count: 'exact', head: true })
      .eq('image_sha256', imageSha256);
    if (error) {throw new DomainError('TICKET_EXISTS_ERROR', error.message);}
    return (count ?? 0) > 0;
  }
}

export class SupabaseTicketSeatRepository {
  async findByShowtimeAndSeat(
    showtimeId: string,
    seatCode: string
  ): Promise<TicketSeat | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('ticket_seats')
      .select('*')
      .eq('showtime_id', showtimeId)
      .eq('seat_code', seatCode)
      .single();
    if (error) {
      if (error.code === 'PGRST116') {return null;}
      throw new DomainError('SEAT_FETCH_ERROR', error.message);
    }
    return new TicketSeat({
      id: data.id,
      ticketId: data.ticket_id,
      seatCode: data.seat_code,
      showtimeId: data.showtime_id,
      isCheckedIn: data.is_checked_in,
      checkedInAt: data.checked_in_at ? new Date(data.checked_in_at) : null,
      checkedInBy: data.checked_in_by ?? undefined,
    });
  }

  async save(seat: TicketSeat): Promise<TicketSeat> {
    const supabase = getSupabaseClient();
    const plain = seat.toPlainObject();
    const { data, error } = await supabase
      .from('ticket_seats')
      .upsert(plain, { onConflict: 'showtime_id,seat_code' })
      .select()
      .single();
    if (error) {
      throw new DomainError('SEAT_SAVE_ERROR', error.message);
    }
    return new TicketSeat({
      id: data.id,
      ticketId: data.ticket_id,
      seatCode: data.seat_code,
      showtimeId: data.showtime_id,
      isCheckedIn: data.is_checked_in,
      checkedInAt: data.checked_in_at ? new Date(data.checked_in_at) : null,
      checkedInBy: data.checked_in_by ?? undefined,
    });
  }

  async saveMany(seats: TicketSeat[]): Promise<TicketSeat[]> {
    if (seats.length === 0) {return [];}
    const supabase = getSupabaseClient();
    const plain = seats.map((s) => s.toPlainObject());
    const { data, error } = await supabase
      .from('ticket_seats')
      .upsert(plain, { onConflict: 'showtime_id,seat_code' })
      .select();
    if (error) {
      throw new DomainError('SEAT_SAVE_MANY_ERROR', error.message);
    }
    return (data ?? []).map((d) => new TicketSeat({
      id: d.id,
      ticketId: d.ticket_id,
      seatCode: d.seat_code,
      showtimeId: d.showtime_id,
      isCheckedIn: d.is_checked_in,
      checkedInAt: d.checked_in_at ? new Date(d.checked_in_at) : null,
      checkedInBy: d.checked_in_by ?? undefined,
    }));
  }

  async findCheckedInByShowtime(showtimeId: string): Promise<TicketSeat[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('ticket_seats')
      .select('*')
      .eq('showtime_id', showtimeId)
      .eq('is_checked_in', true);
    if (error) {
      throw new DomainError('SEAT_FETCH_ERROR', error.message);
    }
    return (data ?? []).map((d) => new TicketSeat({
      id: d.id,
      ticketId: d.ticket_id,
      seatCode: d.seat_code,
      showtimeId: d.showtime_id,
      isCheckedIn: d.is_checked_in,
      checkedInAt: d.checked_in_at ? new Date(d.checked_in_at) : null,
      checkedInBy: d.checked_in_by ?? undefined,
    }));
  }
}
