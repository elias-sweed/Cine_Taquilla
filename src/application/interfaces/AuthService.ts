import type { UserSession, LoginCredentials, RegisterData } from '../shared/types';

export interface AuthService {
  getSession(): Promise<UserSession | null>;
  signIn(credentials: LoginCredentials): Promise<UserSession>;
  signUp(data: RegisterData): Promise<UserSession>;
  signOut(): Promise<void>;
  onAuthStateChange(callback: (session: UserSession | null) => void): () => void;
  getCurrentUser(): Promise<UserSession | null>;
}
