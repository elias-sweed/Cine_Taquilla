import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  className?: string;
}

export const EmptyState = ({
  title,
  description,
  icon,
  className,
}: EmptyStateProps) => {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-cinema-secondary py-12 ${className ?? ''}`}>
      {icon ?? <Inbox className="w-10 h-10 text-cinema-secondary" />}
      <h3 className="text-lg font-medium">{title}</h3>
      {description && <p className="text-sm max-w-xs text-center">{description}</p>}
    </div>
  );
};
