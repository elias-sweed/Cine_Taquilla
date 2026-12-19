import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { UserSession } from '@/application/shared/types/AuthTypes';
import { getSupabaseClient, isSupabaseConfigured } from '@/infrastructure/supabase/client';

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

  const refreshSession = useCallback(async () => {
    if (!configured) {
      setLoading(false);
      return;
    }
    try {
      const supabase = getSupabaseClient();
      const { data } = await supabase.auth.getSession();
      if (data.session?.user) {
        setSession({
          userId: data.session.user.id,
          email: data.session.user.email ?? '',
          role: 'ACCESS_OPERATOR',
          isAuthenticated: true,
        });
      } else {
        setSession(null);
      }
    } catch {
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, [configured]);

  useEffect(() => {
    refreshSession();

    if (!configured) {
      setLoading(false);
      return;
    }

    const supabase = getSupabaseClient();
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          setSession({
            userId: session.user.id,
            email: session.user.email ?? '',
            role: 'ACCESS_OPERATOR',
            isAuthenticated: true,
          });
        } else {
          setSession(null);
        }
        setLoading(false);
      }
    );
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [configured, refreshSession]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!configured) throw new Error(NOT_CONFIGURED_ERROR);
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  }, [configured]);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    if (!configured) throw new Error(NOT_CONFIGURED_ERROR);
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw new Error(error.message);
  }, [configured]);

  const signOut = useCallback(async () => {
    if (!configured) throw new Error(NOT_CONFIGURED_ERROR);
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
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
  return context;
};
