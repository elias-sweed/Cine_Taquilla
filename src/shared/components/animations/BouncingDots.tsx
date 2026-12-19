interface BouncingDotsProps {
  label?: string;
}

/** Tres puntos rebotando: carga breve de datos. */
export const BouncingDots = ({ label }: BouncingDotsProps) => (
  <div className="inline-flex items-center gap-2 text-cinema-secondary" role="status" aria-live="polite">
    <span className="flex items-end gap-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="cc-dot w-1.5 h-1.5 rounded-full bg-cinema-primary"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
    {label && <span className="text-xs">{label}</span>}
  </div>
);
