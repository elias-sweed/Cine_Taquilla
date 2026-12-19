import { getSupabaseClient } from '../../supabase/client';
import { DomainError } from '../../../domain/shared/errors/DomainError';

export class SupabaseBranchRepository {
  async getAll(): Promise<any[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('branches')
      .select('*')
      .order('name');
    if (error) {throw new DomainError('BRANCH_FETCH_ERROR', error.message);}
    return data ?? [];
  }

  async getById(id: string): Promise<any | null> {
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
    return data;
  }

  async create(branch: any): Promise<any> {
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
    return data;
  }

  async update(id: string, updates: any): Promise<any> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('branches')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) {throw new DomainError('BRANCH_UPDATE_ERROR', error.message);}
    return data;
  }

  async delete(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('branches').delete().eq('id', id);
    if (error) {throw new DomainError('BRANCH_DELETE_ERROR', error.message);}
  }
}
