import { getSupabaseClient } from '../../supabase/client';
import { DomainError } from '../../../domain/shared/errors/DomainError';

export class SupabaseRoomRepository {
  async getAll(): Promise<any[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('rooms')
      .select(`
        *,
        branches (name, code)
      `)
      .order('number');
    if (error) {throw new DomainError('ROOM_FETCH_ERROR', error.message);}
    return data ?? [];
  }

  async getById(id: string): Promise<any | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('rooms')
      .select(`
        *,
        branches (name, code)
      `)
      .eq('id', id)
      .single();
    if (error) {
      if (error.code === 'PGRST116') {return null;}
      throw new DomainError('ROOM_FETCH_ERROR', error.message);
    }
    return data;
  }

  async create(room: any): Promise<any> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('rooms')
      .insert(room)
      .select()
      .single();
    if (error) {
      if (error.code === '23505') {
        throw new DomainError('DUPLICATE_ROOM', 'Ya existe una sala con ese número en esta sede');
      }
      throw new DomainError('ROOM_CREATE_ERROR', error.message);
    }
    return data;
  }

  async update(id: string, updates: any): Promise<any> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('rooms')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) {throw new DomainError('ROOM_UPDATE_ERROR', error.message);}
    return data;
  }

  async delete(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('rooms').delete().eq('id', id);
    if (error) {throw new DomainError('ROOM_DELETE_ERROR', error.message);}
  }
}
