import { useCallback, useEffect, useState } from 'react';
import { Inbox } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useToast } from '@/shared/components/ui/toast';
import { useAuth } from '@/shared/hooks/useAuth';
import { SkeletonShimmer } from '@/shared/components/animations';
import { ReviewItemCard } from '@/features/ticket-import/components/ReviewItemCard';
import { TicketImportPipeline } from '@/infrastructure/services/TicketImportPipeline';
import type { ImportBatchItemRow } from '@/application/shared/types/TicketTypes';

const pipeline = new TicketImportPipeline();

export const OcrReviewPage = () => {
  const { showToast } = useToast();
  const { session } = useAuth();
  const [items, setItems] = useState<ImportBatchItemRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const data = await pipeline.listPendingItems();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar la revisión pendiente');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const removeItem = (item: ImportBatchItemRow) => {
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  };

  if (loading) {
    return (
      <div className="page-container space-y-3">
        <SkeletonShimmer className="h-10 w-64" />
        <SkeletonShimmer className="h-40" />
        <SkeletonShimmer className="h-40" />
      </div>
    );
  }

  return (
    <div className="page-container space-y-4 cc-fade-up">
      <div className="section-header">
        <div>
          <h1 className="section-title">Revisión OCR</h1>
          <p className="section-subtitle">
            Comprobantes importados pendientes de confirmación ({items.length}).
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load()}>
          Actualizar
        </Button>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-cinema-error/10 border border-cinema-error/20 text-cinema-error text-sm">
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-cinema-secondary/20 bg-cinema-card py-16 text-cinema-secondary">
          <Inbox className="w-10 h-10" />
          <p className="text-sm">No hay comprobantes pendientes de revisión.</p>
          <p className="text-xs">Importa fotografías desde «Entradas online».</p>
        </div>
      ) : (
        items.map((item) => (
          <ReviewItemCard
            key={item.id}
            item={item}
            previewUrl={item.imageUrl}
            duplicateReason={item.status === 'DUPLICATE' ? 'Marcado como posible duplicado al importar' : null}
            pipeline={pipeline}
            userId={session?.userId ?? ''}
            onApproved={(i) => { removeItem(i); showToast({ type: 'success', title: 'Compra registrada' }); }}
            onRejected={(i) => { removeItem(i); showToast({ type: 'info', title: 'Item rechazado' }); }}
          />
        ))
      )}
    </div>
  );
};
