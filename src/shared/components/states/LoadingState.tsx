import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
  className?: string;
}

export const LoadingState = ({ message = 'Cargando...', className }: LoadingStateProps) => {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-cinema-secondary ${className ?? ''}`}>
      <Loader2 className="w-8 h-8 animate-spin text-cinema-primary" />
      <span className="text-sm">{message}</span>
    </div>
  );
};
