import { useAuth as useAppAuth } from '@/app/providers/AuthProvider';
import { useNavigate } from 'react-router-dom';

export const useAuth = () => {
  return useAppAuth();
};

export { useNavigate };
