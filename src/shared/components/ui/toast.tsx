import { useState, useCallback, useEffect, createContext, useContext } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ToastContextType {
  showToast: (toast: Omit<Toast, 'id'>) => void;
  dismissToast: (id: string) => void;
  toasts: Toast[];
}

const ToastContext = createContext<ToastContextType | null>(null);

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = crypto.randomUUID();
    const newToast: Toast = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);

    if (toast.duration !== 0) {
      setTimeout(() => {
        dismissToast(id);
      }, toast.duration ?? 5000);
    }
  }, [dismissToast]);

  const typeColors: Record<ToastType, string> = {
    success: 'bg-cinema-success/10 border-cinema-success/20 text-cinema-success',
    error: 'bg-cinema-error/10 border-cinema-error/20 text-cinema-error',
    warning: 'bg-cinema-warning/10 border-cinema-warning/20 text-cinema-warning',
    info: 'bg-cinema-primary/10 border-cinema-primary/20 text-cinema-primary',
  };

  const typeIcons: Record<ToastType, React.ReactNode> = {
    success: <CheckCircle className="w-5 h-5" />,
    error: <AlertCircle className="w-5 h-5" />,
    warning: <Info className="w-5 h-5" />,
    info: <Info className="w-5 h-5" />,
  };

  return (
    <ToastContext.Provider value={{ showToast, dismissToast, toasts }}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-lg border shadow-lg min-w-[300px] ${typeColors[toast.type]}`}
          >
            <div className="flex-shrink-0 mt-0.5">{typeIcons[toast.type]}</div>
            <div>
              <h4 className="font-semibold sm:text-sm">{toast.title}</h4>
              {toast.message && (
                <p className="text-xs opacity-90 mt-0.5">{toast.message}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="absolute top-2 right-2 text-opacity-50 hover:text-opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast debe usarse dentro de ToastProvider');
  }
  return context;
};
