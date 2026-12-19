import { useAuth as useAppAuth } from '@/app/providers/AuthProvider';

export const useAuth = () => {
  return useAppAuth();
};
