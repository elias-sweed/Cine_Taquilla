import { getSupabaseClient } from '../../supabase/client';
import type { ProfileRepository, Profile } from '../../../domain/interfaces/repositories/ProfileRepository';
import type { UserRole } from '../../../domain/shared/types/UserRole';
import { DomainError } from '../../../domain/shared/errors/DomainError';

export class SupabaseProfileRepository implements ProfileRepository {
  async findById(id: string): Promise<Profile | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();
    if (error) {
      if (error.code === 'PGRST116') {return null;}
      throw new DomainError('PROFILE_FETCH_ERROR', error.message);
    }
    return mapDbProfile(data);
  }

  async findByEmail(email: string): Promise<Profile | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', email)
      .single();
    if (error) {
      if (error.code === 'PGRST116') {return null;}
      throw new DomainError('PROFILE_FETCH_ERROR', error.message);
    }
    return mapDbProfile(data);
  }

  async save(profile: Profile): Promise<Profile> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('profiles')
      .upsert({
        id: profile.id,
        email: profile.email,
        full_name: profile.fullName,
        role: profile.role,
        is_active: profile.isActive,
      })
      .select()
      .single();
    if (error) {throw new DomainError('PROFILE_SAVE_ERROR', error.message);}
    return mapDbProfile(data);
  }

  async findAll(): Promise<Profile[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from('profiles').select('*');
    if (error) {throw new DomainError('PROFILE_FETCH_ALL_ERROR', error.message);}
    return (data ?? []).map(mapDbProfile);
  }
}

interface ProfileDbRow {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  is_active: boolean;
}

const mapDbProfile = (row: ProfileDbRow): Profile => ({
  id: row.id,
  email: row.email,
  fullName: row.full_name,
  role: row.role as UserRole,
  isActive: row.is_active,
});
