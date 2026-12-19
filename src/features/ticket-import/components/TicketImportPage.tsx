import { useCallback, useEffect, useRef, useState } from 'react';
import { UploadCloud, ImagePlus, X, Play, FileWarning } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useToast } from '@/shared/components/ui/toast';
import { useAuth } from '@/shared/hooks/useAuth';
import {
  BouncingDots,
  ProgressBar,
  SkeletonShimmer,
  SpinnerArc,
} from '@/shared/components/animations';
import { ReviewItemCard } from './ReviewItemCard';
import {
  TicketImportPipeline,
  type ImportProgress,
  type ProcessedImportItem,
} from '@/infrastructure/services/TicketImportPipeline';
import type { ImportBatchItemRow } from '@/application/shared/types/TicketTypes';

const pipeline = new TicketImportPipeline();

interface SelectedImage {
  id: string;
  file: File;
  previewUrl: string;
}

const STAGE_LABELS: Record<ImportProgress['stage'], string> = {
  hash: 'Analizando imagen',
  ocr: 'Leyendo texto (OCR)',
  parse: 'Extrayendo datos',
  save: 'Guardando',
  done: 'Listo',
  error: 'Error',
};

export const TicketImportPage = () => {
  const { showToast } = useToast();
  const { session } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);

  const [images, setImages] = useState<SelectedImage[]>([]);
  const imagesRef = useRef<SelectedImage[]>([]);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<ImportProgress | null>(null);
  const [results, setResults] = useState<ProcessedImportItem[]>([]);
  const [ocrAvailable, setOcrAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    void pipeline.isOcrAvailable().then(setOcrAvailable);
  }, []);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    // Al desmontar: revocar las URLs de vista previa creadas
    return () => {
      imagesRef.current.forEach((image) => URL.revokeObjectURL(image.previewUrl));
    };
  }, []);

  const addFiles = useCallback((files: FileList | File[]) => {
    const list = [...files].filter((file) => file.type.startsWith('image/'));
    if (list.length === 0) {
      return;
    }
    setImages((prev) => [
      ...prev,
      ...list.map((file) => ({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
      })),
    ]);
  }, []);

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((image) => image.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((image) => image.id !== id);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files) {
      addFiles(e.dataTransfer.files);
    }
  };

  const handleProcess = async () => {
    if (!session?.userId) {
      showToast({ type: 'error', title: 'Sesión no válida', message: 'Vuelve a iniciar sesión' });
      return;
    }
    if (images.length === 0) {
      return;
    }
    setProcessing(true);
    setProgress(null);
    try {
      const processed = await pipeline.processImages(
        images.map((image) => image.file),
        session.userId,
        setProgress
      );
      setResults((prev) => [...processed, ...prev]);
      images.forEach((image) => URL.revokeObjectURL(image.previewUrl));
      setImages([]);
      if (processed.length === 0) {
        showToast({ type: 'error', title: 'Sin resultados', message: 'No se pudo procesar ninguna imagen' });
      }
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Error al procesar',
        message: err instanceof Error ? err.message : 'Error desconocido',
      });
    } finally {
      setProcessing(false);
      setProgress(null);
    }
  };

  const handleApproved = (item: ImportBatchItemRow) => {
    showToast({ type: 'success', title: 'Compra registrada', message: `Código ${item.qrExternalCode ?? item.parsedTicketNumber ?? ''}` });
  };

  const handleRejected = (item: ImportBatchItemRow) => {
    showToast({ type: 'info', title: 'Item rechazado', message: item.id.slice(0, 8) });
  };

  const overallProgress =
    progress && progress.total > 0
      ? (progress.index + (progress.stage === 'done' ? 1 : 0.4)) / progress.total
      : 0;

  const pendingResults = results.filter((r) => !['APPROVED', 'REJECTED'].includes(r.item.status));

  return (
    <div className="page-container space-y-6 cc-fade-up">
      <div className="section-header">
        <div>
          <h1 className="section-title">Entradas online</h1>
          <p className="section-subtitle">
            Importa las fotografías de los comprobantes de compra para registrarlas automáticamente.
          </p>
        </div>
      </div>

      {ocrAvailable === false && (
        <div className="flex items-center gap-2 rounded-lg border border-cinema-warning/30 bg-cinema-warning/10 px-4 py-3 text-sm text-cinema-warning">
          <FileWarning className="w-4 h-4 flex-shrink-0" />
          OCR no disponible en este entorno: las imágenes se mostrarán para revisión y registro manual.
        </div>
      )}

      {/* Dropzone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { inputRef.current?.click(); } }}
        className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 cursor-pointer transition-colors ${
          dragging
            ? 'border-cinema-primary bg-cinema-primary/5'
            : 'border-cinema-secondary/30 bg-cinema-card hover:border-cinema-primary/50'
        }`}
      >
        <UploadCloud className={`w-10 h-10 ${dragging ? 'text-cinema-primary' : 'text-cinema-secondary'}`} />
        <p className="text-sm font-medium text-white">
          Arrastra las fotografías aquí o haz clic para seleccionarlas
        </p>
        <p className="text-xs text-cinema-secondary">Puedes seleccionar varias imágenes (JPG, PNG)</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) {
              addFiles(e.target.files);
            }
            e.target.value = '';
          }}
        />
      </div>

      {/* Previews seleccionadas */}
      {images.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">
              {images.length} imagen(es) seleccionada(s)
            </h2>
            <Button onClick={() => void handleProcess()} disabled={processing}>
              {processing ? <SpinnerArc size={16} /> : <Play size={16} />}
              Procesar
            </Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {images.map((image) => (
              <div key={image.id} className="relative group rounded-lg overflow-hidden border border-cinema-secondary/20">
                <img src={image.previewUrl} alt={image.file.name} className="h-28 w-full object-cover" />
                <button
                  onClick={() => removeImage(image.id)}
                  className="absolute top-1 right-1 rounded-full bg-black/70 p-1 text-white opacity-80 hover:opacity-100"
                  aria-label={`Eliminar ${image.file.name}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <button
              onClick={() => inputRef.current?.click()}
              className="flex h-28 items-center justify-center rounded-lg border border-dashed border-cinema-secondary/30 text-cinema-secondary hover:border-cinema-primary/50 hover:text-cinema-primary"
              aria-label="Agregar más imágenes"
            >
              <ImagePlus className="w-6 h-6" />
            </button>
          </div>
        </section>
      )}

      {/* Progreso real */}
      {processing && (
        <section className="rounded-xl border border-cinema-secondary/20 bg-cinema-card p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-cinema-secondary">
            <span className="inline-flex items-center gap-2">
              <BouncingDots />
              {progress ? `${STAGE_LABELS[progress.stage]} · ${progress.fileName}` : 'Preparando…'}
            </span>
            <span>
              {progress ? `${Math.min(progress.index + 1, progress.total)}/${progress.total}` : ''}
            </span>
          </div>
          {progress?.stage === 'ocr' && progress.ocrProgress > 0 && (
            <ProgressBar value={progress.ocrProgress} label="OCR" />
          )}
          <ProgressBar value={overallProgress} label="Progreso general" />
        </section>
      )}

      {/* Resultados para revisión */}
      <section className="space-y-3">
        {results.length > 0 && (
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">
              Revisión ({pendingResults.length} pendiente(s))
            </h2>
          </div>
        )}
        {processing && results.length === 0 && (
          <div className="space-y-3">
            <SkeletonShimmer className="h-40" />
            <SkeletonShimmer className="h-40" />
          </div>
        )}
        {results.map((result) => (
          <ReviewItemCard
            key={result.item.id}
            item={result.item}
            previewUrl={result.previewUrl}
            duplicateReason={result.duplicateReason}
            pipeline={pipeline}
            userId={session?.userId ?? ''}
            onApproved={handleApproved}
            onRejected={handleRejected}
          />
        ))}
      </section>
    </div>
  );
};
