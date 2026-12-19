import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, X, ImageIcon, AlertTriangle } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { SpinnerArc, SuccessPop } from '@/shared/components/animations';
import type { ShowtimeDTO } from '@/application/shared/types/CinemaTypes';
import type { ImportBatchItemRow } from '@/application/shared/types/TicketTypes';
import type { TicketImportPipeline } from '@/infrastructure/services/TicketImportPipeline';
import { matchShowtimes } from '@/infrastructure/services/TicketImportPipeline';
import { formatTime } from '@/shared/utils/dates';
import { parseSeatsInput } from '@/shared/utils/seats';

interface ReviewItemCardProps {
  item: ImportBatchItemRow;
  previewUrl: string;
  duplicateReason: string | null;
  pipeline: TicketImportPipeline;
  userId: string;
  onApproved: (item: ImportBatchItemRow) => void;
  onRejected: (item: ImportBatchItemRow) => void;
}

export const ReviewItemCard = ({
  item,
  previewUrl,
  duplicateReason,
  pipeline,
  userId,
  onApproved,
  onRejected,
}: ReviewItemCardProps) => {
  const today = new Date().toISOString().slice(0, 10);

  const [movieTitle, setMovieTitle] = useState(item.parsedMovieTitle ?? '');
  const [roomNumber, setRoomNumber] = useState(item.parsedRoomNumber ?? '');
  const [showDate, setShowDate] = useState(item.parsedShowDate ?? today);
  const [showTime, setShowTime] = useState(formatTime(item.parsedShowTime) ?? '');
  const [seatsText, setSeatsText] = useState((item.parsedSeats ?? []).join(', '));
  const [quantity, setQuantity] = useState(String(item.parsedQuantity ?? ''));
  const [ticketNumber, setTicketNumber] = useState(item.parsedTicketNumber ?? '');
  const [customerName, setCustomerName] = useState(item.parsedCustomerName ?? '');
  const [externalCode, setExternalCode] = useState(item.qrExternalCode ?? '');

  const [showtimes, setShowtimes] = useState<ShowtimeDTO[]>([]);
  const [loadingShowtimes, setLoadingShowtimes] = useState(false);
  const [selectedShowtimeId, setSelectedShowtimeId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<'APPROVED' | 'REJECTED' | null>(null);

  const loadShowtimes = useCallback(async (date: string) => {
    if (!date) {
      setShowtimes([]);
      return;
    }
    setLoadingShowtimes(true);
    try {
      const data = await pipeline.getShowtimesForDate(date);
      setShowtimes(data);
    } catch {
      setShowtimes([]);
    } finally {
      setLoadingShowtimes(false);
    }
  }, [pipeline]);

  useEffect(() => {
    void loadShowtimes(showDate);
  }, [showDate, loadShowtimes]);

  // Sugerencia automática de función (el operador siempre confirma)
  useEffect(() => {
    if (selectedShowtimeId || showtimes.length === 0) {
      return;
    }
    const [best] = matchShowtimes(
      { movieTitle: movieTitle || null, roomNumber: roomNumber || null, showTime: showTime || null },
      showtimes
    );
    if (best) {
      setSelectedShowtimeId(best.id);
    }
  }, [showtimes, selectedShowtimeId, movieTitle, roomNumber, showTime]);

  const selectedShowtime = useMemo(
    () => showtimes.find((s) => s.id === selectedShowtimeId) ?? null,
    [showtimes, selectedShowtimeId]
  );

  const warnings = item.warnings ?? [];

  const handleApprove = async () => {
    setError(null);
    if (!selectedShowtimeId) {
      setError('Selecciona la función a la que pertenece esta compra.');
      return;
    }
    setSaving(true);
    try {
      await pipeline.approveItem(
        item,
        selectedShowtimeId,
        {
          movieTitle: movieTitle || null,
          roomNumber: roomNumber || null,
          showDate: showDate || null,
          showTime: showTime || null,
          seats: parseSeatsInput(seatsText),
          quantity: quantity ? Number(quantity) : null,
          ticketNumber: ticketNumber || null,
          customerName: customerName || null,
          externalCode: externalCode || null,
        },
        userId
      );
      setDone('APPROVED');
      onApproved(item);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar el ticket');
    } finally {
      setSaving(false);
    }
  };

  const handleReject = async () => {
    setSaving(true);
    setError(null);
    try {
      await pipeline.rejectItem(item, userId);
      setDone('REJECTED');
      onRejected(item);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo rechazar el item');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-cinema-secondary/20 bg-cinema-card p-4 cc-fade-up">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Imagen */}
        <div className="rounded-lg overflow-hidden border border-cinema-secondary/10 bg-cinema-dark/50 flex items-center justify-center min-h-[220px]">
          {previewUrl ? (
            <img src={previewUrl} alt="Comprobante" className="max-h-[320px] w-auto object-contain" />
          ) : (
            <div className="flex flex-col items-center gap-2 text-cinema-secondary text-xs">
              <ImageIcon className="w-8 h-8" />
              Sin vista previa
            </div>
          )}
        </div>

        {/* Datos extraídos / editables */}
        <div className="space-y-3">
          {duplicateReason && (
            <div className="flex items-center gap-2 rounded-lg border border-cinema-warning/30 bg-cinema-warning/10 px-3 py-2 text-xs text-cinema-warning">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              Posible duplicado: {duplicateReason}
            </div>
          )}
          {warnings.length > 0 && (
            <ul className="rounded-lg border border-cinema-warning/20 bg-cinema-warning/5 px-3 py-2 text-xs text-cinema-warning space-y-0.5">
              {warnings.map((w) => (
                <li key={w}>• {w}</li>
              ))}
            </ul>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div className="col-span-2 space-y-1">
              <label className="text-xs text-cinema-secondary">Película (texto del comprobante)</label>
              <Input value={movieTitle} onChange={(e) => setMovieTitle(e.target.value)} placeholder="CAPITAN AMERICA" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-cinema-secondary">Sala</label>
              <Input value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} placeholder="3" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-cinema-secondary">Fecha</label>
              <Input type="date" value={showDate} onChange={(e) => setShowDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-cinema-secondary">Hora</label>
              <Input value={showTime} onChange={(e) => setShowTime(e.target.value)} placeholder="18:10" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-cinema-secondary">Cantidad</label>
              <Input type="number" min={1} value={quantity} onChange={(e) => setQuantity(e.target.value)} />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-xs text-cinema-secondary">Asientos (separados por coma)</label>
              <Input value={seatsText} onChange={(e) => setSeatsText(e.target.value)} placeholder="F5, F6" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-cinema-secondary">Código de compra</label>
              <Input value={externalCode} onChange={(e) => setExternalCode(e.target.value)} placeholder="WP09I-------" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-cinema-secondary">N° ticket (opcional)</label>
              <Input value={ticketNumber} onChange={(e) => setTicketNumber(e.target.value)} placeholder="Automático" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-xs text-cinema-secondary">Cliente (opcional)</label>
              <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-cinema-secondary">Función</label>
            <select
              value={selectedShowtimeId}
              onChange={(e) => setSelectedShowtimeId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">
                {loadingShowtimes ? 'Cargando funciones…' : 'Selecciona una función…'}
              </option>
              {showtimes.map((s) => (
                <option key={s.id} value={s.id}>
                  {formatTime(s.showTime)} · Sala {s.roomNumber ?? '-'} · {s.movieTitle ?? 'Película'}
                </option>
              ))}
            </select>
            {selectedShowtime && (
              <p className="text-xs text-cinema-secondary">
                {selectedShowtime.movieTitle} · Sala {selectedShowtime.roomNumber} ·{' '}
                {selectedShowtime.showDate} {formatTime(selectedShowtime.showTime)}
              </p>
            )}
            {showtimes.length === 0 && !loadingShowtimes && (
              <p className="text-xs text-cinema-warning">
                No hay funciones para esa fecha. Verifica la fecha o programa la función primero.
              </p>
            )}
          </div>

          {error && <p className="text-sm text-cinema-error">{error}</p>}
          {done && (
            <SuccessPop message={done === 'APPROVED' ? 'Compra registrada' : 'Item rechazado'} />
          )}

          <div className="flex items-center gap-2 pt-1">
            <Button onClick={() => void handleApprove()} disabled={saving || done !== null}>
              {saving ? <SpinnerArc size={16} /> : <Check size={16} />}
              Confirmar registro
            </Button>
            <Button variant="outline" onClick={() => void handleReject()} disabled={saving || done !== null}>
              <X size={16} />
              Rechazar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
