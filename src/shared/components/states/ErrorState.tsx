import { AlertCircle } from 'lucide-react';

interface ErrorStateProps {
  title: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export const ErrorState = ({
  title,
  message,
  onRetry,
  retryLabel = 'Reintentar',
  className,
}: ErrorStateProps) => {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-cinema-error py-12 ${className ?? ''}`}>
      <AlertCircle className="w-10 h-10" />
      <h3 className="text-lg font-medium">{title}</h3>
      <p className="text-sm max-w-xs text-center">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 text-xs font-medium underline"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
};
