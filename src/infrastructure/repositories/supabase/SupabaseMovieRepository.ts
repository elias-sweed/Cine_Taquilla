import { getSupabaseClient } from '../../supabase/client';
import { DomainError } from '../../../domain/shared/errors/DomainError';

export interface MovieRow {
  id: string;
  title: string;
  original_title: string | null;
  duration_minutes: number | null;
  classification: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MovieInsert {
  title: string;
  original_title?: string | null;
  duration_minutes?: number | null;
  classification?: string | null;
}

export interface MovieUpdate {
  title?: string;
  original_title?: string | null;
  duration_minutes?: number | null;
  classification?: string | null;
  is_active?: boolean;
}

export class SupabaseMovieRepository {
  async getAll(): Promise<MovieRow[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('movies')
      .select('*')
      .order('title');
    if (error) {throw new DomainError('MOVIE_FETCH_ERROR', error.message);}
    return (data ?? []) as MovieRow[];
  }

  async getById(id: string): Promise<MovieRow | null> {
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
    return data as MovieRow;
  }

  async create(movie: MovieInsert): Promise<MovieRow> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('movies')
      .insert(movie)
      .select()
      .single();
    if (error) {throw new DomainError('MOVIE_CREATE_ERROR', error.message);}
    return data as MovieRow;
  }

  async update(id: string, updates: MovieUpdate): Promise<MovieRow> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('movies')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) {throw new DomainError('MOVIE_UPDATE_ERROR', error.message);}
    return data as MovieRow;
  }

  async delete(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('movies').delete().eq('id', id);
    if (error) {throw new DomainError('MOVIE_DELETE_ERROR', error.message);}
  }
}
