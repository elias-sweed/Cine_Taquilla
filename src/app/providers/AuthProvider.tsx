import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type { UserSession } from '@/application/shared/types/AuthTypes';
import { getSupabaseClient, isSupabaseConfigured } from '@/infrastructure/supabase/client';
import type { Profile } from '@/domain/interfaces/repositories/ProfileRepository';
import { SupabaseProfileRepository } from '@/infrastructure/repositories/supabase/SupabaseProfileRepository';

const NOT_CONFIGURED_ERROR = 'Supabase no está configurado. Define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env';

const AuthContext = createContext<{
  session: UserSession | null;
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
}>({
  session: null,
  loading: true,
  isConfigured: false,
  signIn: async () => { throw new Error(NOT_CONFIGURED_ERROR); },
  signUp: async () => { throw new Error(NOT_CONFIGURED_ERROR); },
  signOut: async () => { throw new Error(NOT_CONFIGURED_ERROR); },
  refreshSession: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);
  const configured = isSupabaseConfigured();

  // Crear repository una sola vez usando ref para evitar recrearlo en cada render
  const profileRepositoryRef = useRef<SupabaseProfileRepository | null>(null);
  if (!profileRepositoryRef.current) {
    profileRepositoryRef.current = new SupabaseProfileRepository();
  }
  const profileRepository = profileRepositoryRef.current;

  const mapProfileToSession = useCallback((profile: Profile | null, userId: string, email: string): UserSession | null => {
    if (!profile || !profile.isActive) {
      return null;
    }
    return {
      userId,
      email,
      role: profile.role,
      isAuthenticated: true,
    };
  }, []);

  const refreshSession = useCallback(async () => {
    if (!configured) {
      setLoading(false);
      return;
    }
    try {
      const supabase = getSupabaseClient();
      const { data } = await supabase.auth.getSession();
      if (data.session?.user) {
        const profile = await profileRepository.findById(data.session.user.id);
        const mapped = mapProfileToSession(profile, data.session.user.id, data.session.user.email ?? '');
        setSession(mapped);
      } else {
        setSession(null);
      }
    } catch {
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, [configured, profileRepository, mapProfileToSession]);

  useEffect(() => {
    // Siempre ejecutar refreshSession al montar o cuando configured cambie
    void refreshSession();

    if (!configured) {
      // Si no está configurado, no hay nada más que hacer
      return;
    }

    const supabase = getSupabaseClient();
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          const profile = await profileRepository.findById(session.user.id);
          const mapped = mapProfileToSession(profile, session.user.id, session.user.email ?? '');
          setSession(mapped);
        } else {
          setSession(null);
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [configured, refreshSession, profileRepository, mapProfileToSession]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!configured) {throw new Error(NOT_CONFIGURED_ERROR);}
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {throw new Error(error.message);}
  }, [configured]);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    if (!configured) {throw new Error(NOT_CONFIGURED_ERROR);}
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) {throw new Error(error.message);}
  }, [configured]);

  const signOut = useCallback(async () => {
    if (!configured) {throw new Error(NOT_CONFIGURED_ERROR);}
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signOut();
    if (error) {throw new Error(error.message);}
    setSession(null);
  }, [configured]);

  return (
    <AuthContext.Provider value={{ session, loading, isConfigured: configured, signIn, signUp, signOut, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};
