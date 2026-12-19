import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { isSupabaseConfigured } from '@/infrastructure/supabase/client';
import { routes } from './routes';

export const ConfigGuard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      navigate(routes.config, { replace: true });
    }
  }, [navigate]);

  return null;
};
