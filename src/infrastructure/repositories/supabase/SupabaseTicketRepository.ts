import { getSupabaseClient } from '../../supabase/client';
import type { TicketRepository } from '../../../../domain/interfaces/repositories/TicketRepository';
import type { Ticket } from '../../../../domain/entities/Ticket';
import type { TicketSeat } from '../../../../domain/entities/TicketSeat';
import { DomainError } from '../../../../domain/shared/errors/DomainError';

const mapDbTicketToDomain = (row: any): Ticket => {
  return new Ticket({
    id: row.id,
    showtimeId: row.showtime_id,
    ticketNumber: row.ticket_number,
    externalCode: row.external_code ?? undefined,
    sourceType: row.source_type as 'PHYSICAL' | 'ONLINE',
    customerName: row.customer_name ?? undefined,
    quantity: row.quantity,
    status: row.status as any,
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
      if (error.code === 'PGRST116') return null;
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
      if (error.code === 'PGRST116') return null;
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
      if (error.code === 'PGRST116') return null;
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
    if (tickets.length === 0) return [];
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
    if (error) throw new DomainError('TICKET_EXISTS_ERROR', error.message);
    return (count ?? 0) > 0;
  }

  async existsByExternalCode(externalCode: string): Promise<boolean> {
    const supabase = getSupabaseClient();
    const { count, error } = await supabase
      .from('tickets')
      .select('*', { count: 'exact', head: true })
      .eq('external_code', externalCode);
    if (error) throw new DomainError('TICKET_EXISTS_ERROR', error.message);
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
      if (error.code === 'PGRST116') return null;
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
    if (seats.length === 0) return [];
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
