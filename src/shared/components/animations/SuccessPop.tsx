import { CheckCircle2 } from 'lucide-react';

interface SuccessPopProps {
  message: string;
}

/** Confirmación breve tras guardar un registro. Se desmonta sola por el padre. */
export const SuccessPop = ({ message }: SuccessPopProps) => (
  <div
    className="cc-pop inline-flex items-center gap-2 rounded-lg border border-cinema-success/30 bg-cinema-success/10 px-3 py-2 text-sm text-cinema-success"
    role="status"
    aria-live="polite"
  >
    <CheckCircle2 className="w-4 h-4" />
    {message}
  </div>
);
