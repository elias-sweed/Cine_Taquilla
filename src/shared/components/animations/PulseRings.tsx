interface PulseRingsProps {
  size?: number;
}

/** Anillos pulsantes: indicador de "en espera" durante procesamiento largo. */
export const PulseRings = ({ size = 40 }: PulseRingsProps) => (
  <span
    className="relative inline-flex items-center justify-center text-cinema-primary"
    style={{ width: size, height: size }}
    aria-hidden="true"
  >
    <span className="cc-ring absolute inset-0 rounded-full border-2 border-current" />
    <span className="cc-ring absolute inset-0 rounded-full border-2 border-current" style={{ animationDelay: '0.5s' }} />
    <span className="w-2 h-2 rounded-full bg-current" />
  </span>
);
