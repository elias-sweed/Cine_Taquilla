interface SpinnerArcProps {
  size?: number;
  label?: string;
}

/** Arco giratorio: usado mientras se procesa OCR o se cargan datos. */
export const SpinnerArc = ({ size = 32, label }: SpinnerArcProps) => {
  const stroke = Math.max(3, Math.round(size / 10));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="inline-flex items-center gap-3 text-cinema-secondary" role="status" aria-live="polite">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="cc-spin">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.15}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#3b82f6"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference * 0.3} ${circumference}`}
        />
      </svg>
      {label && <span className="text-xs">{label}</span>}
    </div>
  );
};
