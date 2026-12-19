export interface EnvConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  isConfigured: boolean;
}

export const loadEnvConfig = (): EnvConfig => {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const isConfigured = Boolean(supabaseUrl && supabaseAnonKey);

  return {
    supabaseUrl: supabaseUrl ?? '',
    supabaseAnonKey: supabaseAnonKey ?? '',
    isConfigured,
  };
};

export const validateEnvConfig = (config: EnvConfig): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  if (!config.supabaseUrl) {
    errors.push('VITE_SUPABASE_URL no está definida');
  }
  if (!config.supabaseAnonKey) {
    errors.push('VITE_SUPABASE_ANON_KEY no está definida');
  }
  return { valid: errors.length === 0, errors };
};
