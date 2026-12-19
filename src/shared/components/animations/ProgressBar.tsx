interface ProgressBarProps {
  /** Progreso real 0..1. Solo se muestra cuando el dato existe. */
  value: number;
  label?: string;
}

/** Barra de porcentaje: solo para progreso REAL (ej. OCR de tesseract). */
export const ProgressBar = ({ value, label }: ProgressBarProps) => {
  const percent = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className="w-full" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      {label && (
        <div className="flex items-center justify-between text-xs text-cinema-secondary mb-1">
          <span>{label}</span>
          <span>{percent}%</span>
        </div>
      )}
      <div className="h-2 w-full rounded-full bg-cinema-secondary/20 overflow-hidden">
        <div
          className="h-full rounded-full bg-cinema-primary transition-all duration-200"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};
