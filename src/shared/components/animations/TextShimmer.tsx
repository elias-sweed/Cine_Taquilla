interface TextShimmerProps {
  text: string;
  className?: string;
}

/** Texto con brillo: usado en la transición de bienvenida tras el login. */
export const TextShimmer = ({ text, className }: TextShimmerProps) => (
  <span className={`cc-text-shimmer font-semibold ${className ?? ''}`}>{text}</span>
);
