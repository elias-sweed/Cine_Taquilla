import { cn } from '@/shared/lib/utils';

interface SkeletonShimmerProps {
  className?: string;
}

/** Bloque de carga con brillo deslizante. */
export const SkeletonShimmer = ({ className }: SkeletonShimmerProps) => (
  <div className={cn('cc-shimmer rounded-lg', className)} aria-hidden="true" />
);
