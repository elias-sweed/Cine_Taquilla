import { getSupabaseClient } from '../../supabase/client';
import { DomainError } from '../../../domain/shared/errors/DomainError';

export class SupabaseMovieRepository {
  async getAll(): Promise<any[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('movies')
      .select('*')
      .order('title');
    if (error) {throw new DomainError('MOVIE_FETCH_ERROR', error.message);}
    return data ?? [];
  }

  async getById(id: string): Promise<any | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('movies')
      .select('*')
      .eq('id', id)
      .single();
    if (error) {
      if (error.code === 'PGRST116') {return null;}
      throw new DomainError('MOVIE_FETCH_ERROR', error.message);
    }
    return data;
  }

  async create(movie: any): Promise<any> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('movies')
      .insert(movie)
      .select()
      .single();
    if (error) {throw new DomainError('MOVIE_CREATE_ERROR', error.message);}
    return data;
  }

  async update(id: string, updates: any): Promise<any> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('movies')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) {throw new DomainError('MOVIE_UPDATE_ERROR', error.message);}
    return data;
  }

  async delete(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('movies').delete().eq('id', id);
    if (error) {throw new DomainError('MOVIE_DELETE_ERROR', error.message);}
  }
}
