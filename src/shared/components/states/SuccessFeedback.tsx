import { CheckCircle } from 'lucide-react';

interface SuccessFeedbackProps {
  title: string;
  message?: string;
  className?: string;
}

export const SuccessFeedback = ({
  title,
  message,
  className,
}: SuccessFeedbackProps) => {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-cinema-success py-12 ${className ?? ''}`}>
      <CheckCircle className="w-10 h-10" />
      <h3 className="text-lg font-medium">{title}</h3>
      {message && <p className="text-sm max-w-xs text-center">{message}</p>}
    </div>
  );
};
