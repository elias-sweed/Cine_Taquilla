export interface UserSession {
  userId: string;
  email: string;
  role: string;
  isAuthenticated: boolean;
}

export interface AuthState {
  session: UserSession | null;
  loading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  role: string;
}
