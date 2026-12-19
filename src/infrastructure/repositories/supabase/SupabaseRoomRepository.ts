import { getSupabaseClient } from '../../supabase/client';
import { DomainError } from '../../../domain/shared/errors/DomainError';

export interface RoomRow {
  id: string;
  branch_id: string;
  number: string;
  name: string | null;
  capacity: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  branches?: { name: string; code: string } | null;
}

export interface RoomInsert {
  branch_id: string;
  number: string;
  name?: string | null;
  capacity: number;
}

export interface RoomUpdate {
  branch_id?: string;
  number?: string;
  name?: string | null;
  capacity?: number;
  is_active?: boolean;
}

const ROOM_SELECT = `
  *,
  branches (name, code)
`;

export class SupabaseRoomRepository {
  async getAll(): Promise<RoomRow[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('rooms')
      .select(ROOM_SELECT)
      .order('number');
    if (error) {throw new DomainError('ROOM_FETCH_ERROR', error.message);}
    return (data ?? []) as RoomRow[];
  }

  async getById(id: string): Promise<RoomRow | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('rooms')
      .select(ROOM_SELECT)
      .eq('id', id)
      .single();
    if (error) {
      if (error.code === 'PGRST116') {return null;}
      throw new DomainError('ROOM_FETCH_ERROR', error.message);
    }
    return data as RoomRow;
  }

  async create(room: RoomInsert): Promise<RoomRow> {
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
    return data as RoomRow;
  }

  async update(id: string, updates: RoomUpdate): Promise<RoomRow> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('rooms')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) {throw new DomainError('ROOM_UPDATE_ERROR', error.message);}
    return data as RoomRow;
  }

  async delete(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('rooms').delete().eq('id', id);
    if (error) {throw new DomainError('ROOM_DELETE_ERROR', error.message);}
  }
}
