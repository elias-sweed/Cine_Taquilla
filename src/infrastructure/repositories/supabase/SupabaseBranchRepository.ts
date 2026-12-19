import { getSupabaseClient } from '../../supabase/client';
import { DomainError } from '../../../domain/shared/errors/DomainError';

export interface BranchRow {
  id: string;
  name: string;
  code: string;
  address: string | null;
  is_active?: boolean;
  created_at: string;
  updated_at: string;
}

export interface BranchInsert {
  name: string;
  code: string;
  address?: string | null;
}

export interface BranchUpdate {
  name?: string;
  code?: string;
  address?: string | null;
  is_active?: boolean;
}

export class SupabaseBranchRepository {
  async getAll(): Promise<BranchRow[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('branches')
      .select('*')
      .order('name');
    if (error) {throw new DomainError('BRANCH_FETCH_ERROR', error.message);}
    return (data ?? []) as BranchRow[];
  }

  async getById(id: string): Promise<BranchRow | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('branches')
      .select('*')
      .eq('id', id)
      .single();
    if (error) {
      if (error.code === 'PGRST116') {return null;}
      throw new DomainError('BRANCH_FETCH_ERROR', error.message);
    }
    return data as BranchRow;
  }

  async create(branch: BranchInsert): Promise<BranchRow> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('branches')
      .insert(branch)
      .select()
      .single();
    if (error) {
      if (error.code === '23505') {
        throw new DomainError('DUPLICATE_BRANCH', 'Ya existe una sede con ese código');
      }
      throw new DomainError('BRANCH_CREATE_ERROR', error.message);
    }
    return data as BranchRow;
  }

  async update(id: string, updates: BranchUpdate): Promise<BranchRow> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('branches')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) {throw new DomainError('BRANCH_UPDATE_ERROR', error.message);}
    return data as BranchRow;
  }

  async delete(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('branches').delete().eq('id', id);
    if (error) {throw new DomainError('BRANCH_DELETE_ERROR', error.message);}
  }
}
