import { getSupabaseClient } from '../../supabase/client';
import { DomainError } from '../../../domain/shared/errors/DomainError';
import type {
  ShowtimeDTO,
  CreateShowtimeInput,
  UpdateShowtimeInput,
  ShowtimeConflictCheck,
} from '../../../application/shared/types/CinemaTypes';

interface ShowtimeRow {
  id: string;
  movie_id: string;
  room_id: string;
  show_date: string;
  show_time: string;
  end_time: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  movies?: {
    title: string;
    duration_minutes: number | null;
    classification: string | null;
  } | null;
  rooms?: {
    number: string;
    name: string | null;
  } | null;
}

interface ShowtimeWithRelations extends ShowtimeRow {
  movies: ShowtimeRow['movies'];
  rooms: ShowtimeRow['rooms'];
}

const mapRowToDTO = (row: ShowtimeWithRelations): ShowtimeDTO => ({
  id: row.id,
  movieId: row.movie_id,
  movieTitle: row.movies?.title,
  roomId: row.room_id,
  roomNumber: row.rooms?.number,
  showDate: row.show_date,
  showTime: row.show_time,
  endTime: row.end_time,
  isActive: row.is_active,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export class SupabaseShowtimeRepository {
  async getAll(): Promise<ShowtimeDTO[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('showtimes')
      .select(`
        *,
        movies (title, duration_minutes, classification),
        rooms (number, name)
      `)
      .order('show_date', { ascending: true })
      .order('show_time', { ascending: true });
    if (error) {throw new DomainError('SHOWTIME_FETCH_ERROR', error.message);}
    return (data ?? []).map(mapRowToDTO);
  }

  async getById(id: string): Promise<ShowtimeDTO | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('showtimes')
      .select(`
        *,
        movies (title, duration_minutes, classification),
        rooms (number, name)
      `)
      .eq('id', id)
      .single<ShowtimeWithRelations>();
    if (error) {
      if (error.code === 'PGRST116') {return null;}
      throw new DomainError('SHOWTIME_FETCH_ERROR', error.message);
    }
    return mapRowToDTO(data);
  }

  async getByDate(showDate: string): Promise<ShowtimeDTO[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('showtimes')
      .select(`
        *,
        movies (title),
        rooms (number)
      `)
      .eq('show_date', showDate)
      .order('show_time', { ascending: true });
    if (error) {throw new DomainError('SHOWTIME_FETCH_ERROR', error.message);}
    return (data ?? []).map(mapRowToDTO);
  }

  async getByRoom(roomId: string): Promise<ShowtimeDTO[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('showtimes')
      .select(`
        *,
        movies (title),
        rooms (number)
      `)
      .eq('room_id', roomId)
      .order('show_date', { ascending: true })
      .order('show_time', { ascending: true });
    if (error) {throw new DomainError('SHOWTIME_FETCH_ERROR', error.message);}
    return (data ?? []).map(mapRowToDTO);
  }

  async getByMovie(movieId: string): Promise<ShowtimeDTO[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('showtimes')
      .select(`
        *,
        rooms (number)
      `)
      .eq('movie_id', movieId)
      .order('show_date', { ascending: true })
      .order('show_time', { ascending: true });
    if (error) {throw new DomainError('SHOWTIME_FETCH_ERROR', error.message);}
    return (data ?? []).map(mapRowToDTO);
  }

  async create(input: CreateShowtimeInput, createdBy: string): Promise<ShowtimeDTO> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('showtimes')
      .insert({
        movie_id: input.movieId,
        room_id: input.roomId,
        show_date: input.showDate,
        show_time: input.showTime,
        created_by: createdBy,
      })
      .select(`
        *,
        movies (title, duration_minutes, classification),
        rooms (number, name)
      `)
      .single();
    if (error) {
      if (error.code === '23505') {
        throw new DomainError(
          'DUPLICATE_SHOWTIME',
          'Ya existe una función en esa sala para esa fecha y hora'
        );
      }
      throw new DomainError('SHOWTIME_CREATE_ERROR', error.message);
    }
    return mapRowToDTO(data[0] as ShowtimeWithRelations);
  }

  async update(input: UpdateShowtimeInput): Promise<ShowtimeDTO> {
    const supabase = getSupabaseClient();
    const updates: Record<string, unknown> = {};
    if (input.movieId !== undefined) {updates.movie_id = input.movieId;}
    if (input.roomId !== undefined) {updates.room_id = input.roomId;}
    if (input.showDate !== undefined) {updates.show_date = input.showDate;}
    if (input.showTime !== undefined) {updates.show_time = input.showTime;}
    if (input.isActive !== undefined) {updates.is_active = input.isActive;}

    const { data, error } = await supabase
      .from('showtimes')
      .update(updates)
      .eq('id', input.id)
      .select();
    if (error) {throw new DomainError('SHOWTIME_UPDATE_ERROR', error.message);}
    return mapRowToDTO(data[0] as ShowtimeWithRelations);
  }

  async delete(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('showtimes').delete().eq('id', id);
    if (error) {throw new DomainError('SHOWTIME_DELETE_ERROR', error.message);}
  }

  async checkOverlap(
    roomId: string,
    showDate: string,
    showTime: string,
    durationMinutes: number,
    excludeId?: string
  ): Promise<ShowtimeConflictCheck> {
    const supabase = getSupabaseClient();

    const [startHours=0, startMinutes=0] = showTime.split(':').map(Number);
    const startMinutesTotal = startHours * 60 + startMinutes;
    const endMinutesTotal = startMinutesTotal + durationMinutes;

    let query = supabase
      .from('showtimes')
      .select(`
        *,
        movies (duration_minutes, title)
      `)
      .eq('room_id', roomId)
      .eq('show_date', showDate);

    if (excludeId) {
      query = query.neq('id', excludeId);
    }

    const { data, error } = await query;
    if (error) {throw new DomainError('SHOWTIME_CONFLICT_ERROR', error.message);}

    interface OverlapRow {
      id: string;
      show_time: string | null;
      movies?: { duration_minutes: number | null; title: string | null } | null;
    }
    const showtimes = (data ?? []) as OverlapRow[];

    for (const existing of showtimes) {
      const existingDuration = existing.movies?.duration_minutes ?? 60;
      const parts = (existing.show_time || '').split(':');
      const existingStartHours = Number(parts[0]) || 0;
      const existingStartMinutes = Number(parts[1]) || 0;
      const existingStartTotal = existingStartHours * 60 + existingStartMinutes;
      const existingEndTotal = existingStartTotal + existingDuration;

      if (startMinutesTotal < existingEndTotal && endMinutesTotal > existingStartTotal) {
        return {
          hasConflict: true,
          conflictingShowtime: {
            id: existing.id,
            movieId: existing.movies?.title ?? '',
            showDate,
            showTime: existing.show_time ?? '',
          } as unknown as ShowtimeDTO,
        };
      }
    }

    return { hasConflict: false };
  }
}
