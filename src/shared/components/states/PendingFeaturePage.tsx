import { Clock } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/components/ui/card';

interface PendingFeaturePageProps {
  module: string;
}

export const PendingFeaturePage = ({ module }: PendingFeaturePageProps) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-cinema-secondary">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Clock className="w-8 h-8 mx-auto text-cinema-secondary mb-3" />
          <CardTitle className="text-lg">Módulo en desarrollo</CardTitle>
          <p className="text-sm">
            El módulo <strong>{module}</strong> estará disponible en una próxima fase.
          </p>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-cinema-secondary">
            Esta funcionalidad se implementará en las siguientes fases de CineControl.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
