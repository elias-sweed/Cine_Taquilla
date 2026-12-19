import type { UserRole } from '../../shared/types/UserRole';

export interface Profile {
  id: string;
  email: string;
  fullName: string | null;
  role: UserRole;
  isActive: boolean;
}

export interface ProfileRepository {
  findById(id: string): Promise<Profile | null>;
  findByEmail(email: string): Promise<Profile | null>;
  save(profile: Profile): Promise<Profile>;
  findAll(): Promise<Profile[]>;
}
