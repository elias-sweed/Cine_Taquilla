interface SkeletonProps {
  className?: string;
}

export const Skeleton = ({ className }: SkeletonProps) => {
  return (
    <div
      className={`animate-pulse bg-cinema-secondary/10 rounded-lg ${className ?? ''}`}
    />
  );
};
