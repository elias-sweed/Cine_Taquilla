import { getSupabaseClient } from '../../supabase/client';
import { DomainError } from '../../../domain/shared/errors/DomainError';

export class SupabaseShowtimeRepository {
  async getAll(): Promise<any[]> {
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
    if (error) throw new DomainError('SHOWTIME_FETCH_ERROR', error.message);
    return data ?? [];
  }

  async getById(id: string): Promise<any | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('showtimes')
      .select(`
        *,
        movies (title, duration_minutes, classification),
        rooms (number, name)
      `)
      .eq('id', id)
      .single();
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new DomainError('SHOWTIME_FETCH_ERROR', error.message);
    }
    return data;
  }

  async getByDate(showDate: string): Promise<any[]> {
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
    if (error) throw new DomainError('SHOWTIME_FETCH_ERROR', error.message);
    return data ?? [];
  }

  async getByRoom(roomId: string): Promise<any[]> {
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
    if (error) throw new DomainError('SHOWTIME_FETCH_ERROR', error.message);
    return data ?? [];
  }

  async getByMovie(movieId: string): Promise<any[]> {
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
    if (error) throw new DomainError('SHOWTIME_FETCH_ERROR', error.message);
    return data ?? [];
  }

  async create(showtime: any): Promise<any> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('showtimes')
      .insert(showtime)
      .select()
      .single();
    if (error) {
      if (error.code === '23505') {
        throw new DomainError('DUPLICATE_SHOWTIME', 'Ya existe una función en esa sala para esa fecha y hora');
      }
      throw new DomainError('SHOWTIME_CREATE_ERROR', error.message);
    }
    return data;
  }

  async update(id: string, updates: any): Promise<any> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('showtimes')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new DomainError('SHOWTIME_UPDATE_ERROR', error.message);
    return data;
  }

  async delete(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('showtimes').delete().eq('id', id);
    if (error) throw new DomainError('SHOWTIME_DELETE_ERROR', error.message);
  }

  async checkOverlap(
    roomId: string,
    showDate: string,
    showTime: string,
    durationMinutes: number,
    excludeId?: string
  ): Promise<{ hasConflict: boolean; conflictingShowtime?: any }> {
    const supabase = getSupabaseClient();

    // Calcular hora de fin de la nueva función
    const [startHours, startMinutes] = showTime.split(':').map(Number);
    const startMinutesTotal = startHours * 60 + startMinutes;
    const endMinutesTotal = startMinutesTotal + durationMinutes;
    const endHours = Math.floor(endMinutesTotal / 60);
    const endMins = endMinutesTotal % 60;
    const endTimeStr = `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;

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
    if (error) throw new DomainError('SHOWTIME_CONFLICT_ERROR', error.message);

    const showtimes = data ?? [];

    for (const existing of showtimes) {
      const existingDuration = existing.movies?.duration_minutes ?? 60;
      const [existingStartHours, existingStartMinutes] = existing.show_time.split(':').map(Number);
      const existingStartTotal = existingStartHours * 60 + existingStartMinutes;
      const existingEndTotal = existingStartTotal + existingDuration;

      // Verificar solapamiento: [start, end) intersecta [existingStart, existingEnd)
      if (startMinutesTotal < existingEndTotal && endMinutesTotal > existingStartTotal) {
        return {
          hasConflict: true,
          conflictingShowtime: existing,
        };
      }
    }

    return { hasConflict: false };
  }
}
