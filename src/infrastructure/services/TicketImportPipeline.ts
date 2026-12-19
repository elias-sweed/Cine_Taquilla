import type { OcrProvider } from '../../domain/interfaces/providers/OcrProvider';
import type {
  ImportBatchItemRow,
  RegisterTicketInput,
} from '../../application/shared/types/TicketTypes';
import type { ShowtimeDTO } from '../../application/shared/types/CinemaTypes';
import { parseTicketReceipt, type ParsedReceipt } from '../../application/services/TicketReceiptParser';
import { TesseractOcrProvider } from '../providers/ocr';
import { SupabaseImportRepository } from '../repositories/supabase/SupabaseImportRepository';
import { SupabaseTicketRepository } from '../repositories/supabase/SupabaseTicketRepository';
import { SupabaseShowtimeRepository } from '../repositories/supabase/SupabaseShowtimeRepository';
import { sha256Hex, toThumbnailDataUrl } from './imageUtils';

export type ImportStage = 'hash' | 'ocr' | 'parse' | 'save' | 'done' | 'error';

export interface ImportProgress {
  index: number;
  total: number;
  fileName: string;
  stage: ImportStage;
  /** Progreso real del OCR 0..1 (0 si el motor no lo reporta). */
  ocrProgress: number;
  error?: string;
}

export interface ProcessedImportItem {
  item: ImportBatchItemRow;
  previewUrl: string;
  parsed: ParsedReceipt;
  duplicateReason: string | null;
}

export interface ApproveOverrides {
  movieTitle?: string | null;
  roomNumber?: string | null;
  showDate?: string | null;
  showTime?: string | null;
  seats?: string[];
  quantity?: number | null;
  ticketNumber?: string | null;
  customerName?: string | null;
  externalCode?: string | null;
}

const normalizeTitle = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Puntúa qué función del día corresponde mejor a los datos extraídos.
 * No inventa coincidencias: devuelve la lista ordenada por puntaje.
 */
export const matchShowtimes = (
  parsed: Pick<ParsedReceipt, 'movieTitle' | 'roomNumber' | 'showTime'>,
  showtimes: ShowtimeDTO[]
): ShowtimeDTO[] => {
  const scored = showtimes.map((showtime) => {
    let score = 0;
    if (parsed.roomNumber && showtime.roomNumber) {
      if (showtime.roomNumber.replace(/^0+/, '') === parsed.roomNumber.replace(/^0+/, '')) {
        score += 3;
      }
    }
    if (parsed.movieTitle && showtime.movieTitle) {
      const a = normalizeTitle(parsed.movieTitle);
      const b = normalizeTitle(showtime.movieTitle);
      if (a && b && (a.includes(b) || b.includes(a))) {
        score += 3;
      } else {
        const wordsA = new Set(a.split(' ').filter((w) => w.length > 3));
        const wordsB = b.split(' ').filter((w) => w.length > 3);
        const shared = wordsB.filter((w) => wordsA.has(w)).length;
        score += Math.min(shared, 2);
      }
    }
    if (parsed.showTime && showtime.showTime) {
      if (showtime.showTime.startsWith(parsed.showTime)) {
        score += 2;
      }
    }
    return { showtime, score };
  });
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((s) => s.showtime);
};

export class TicketImportPipeline {
  private readonly ocr: OcrProvider;
  private readonly importRepo = new SupabaseImportRepository();
  private readonly ticketRepo = new SupabaseTicketRepository();
  private readonly showtimeRepo = new SupabaseShowtimeRepository();

  constructor(ocr: OcrProvider = new TesseractOcrProvider()) {
    this.ocr = ocr;
  }

  async isOcrAvailable(): Promise<boolean> {
    return this.ocr.isAvailable();
  }

  /**
   * Procesa las fotografías seleccionadas: hash, detección de duplicados,
   * OCR, parseo y persistencia de cada item para revisión.
   */
  async processImages(
    files: File[],
    userId: string,
    onProgress?: (progress: ImportProgress) => void
  ): Promise<ProcessedImportItem[]> {
    const batch = await this.importRepo.createBatch(userId);
    const results: ProcessedImportItem[] = [];

    for (let index = 0; index < files.length; index += 1) {
      const file = files[index];
      if (!file) {
        continue;
      }
      const base = { index, total: files.length, fileName: file.name };
      try {
        onProgress?.({ ...base, stage: 'hash', ocrProgress: 0 });
        const sha = await sha256Hex(file);
        const previewUrl = await toThumbnailDataUrl(file);

        let duplicateReason: string | null = null;
        if (await this.importRepo.existsByImageSha(sha)) {
          duplicateReason = 'Esta imagen ya fue importada antes';
        } else if (await this.ticketRepo.existsByImageSha(sha)) {
          duplicateReason = 'Esta imagen ya fue registrada como ticket';
        }

        onProgress?.({ ...base, stage: 'ocr', ocrProgress: 0 });
        let rawText = '';
        let ocrConfidence: number | null = null;
        if (await this.ocr.isAvailable()) {
          const ocrResult = await this.ocr.extractText(file, (progress) => {
            onProgress?.({ ...base, stage: 'ocr', ocrProgress: progress.progress });
          });
          rawText = ocrResult.rawText;
          ocrConfidence = ocrResult.confidence;
        }

        onProgress?.({ ...base, stage: 'parse', ocrProgress: 1 });
        const parsed = parseTicketReceipt(rawText);

        if (!duplicateReason) {
          if (parsed.externalCode && (await this.ticketRepo.existsByExternalCode(parsed.externalCode))) {
            duplicateReason = `El código ${parsed.externalCode} ya está registrado`;
          } else if (parsed.ticketNumber && (await this.ticketRepo.existsByNumber(parsed.ticketNumber))) {
            duplicateReason = `El ticket ${parsed.ticketNumber} ya está registrado`;
          }
        }

        onProgress?.({ ...base, stage: 'save', ocrProgress: 1 });
        const item = await this.importRepo.addItem({
          batchId: batch.id,
          imageUrl: previewUrl,
          imageSha256: sha,
          ocrRawText: rawText || null,
          parsedTicketNumber: parsed.ticketNumber,
          parsedCustomerName: parsed.customerName,
          parsedMovieTitle: parsed.movieTitle,
          parsedBranchName: null,
          parsedRoomNumber: parsed.roomNumber,
          parsedShowDate: parsed.showDate,
          parsedShowTime: parsed.showTime,
          parsedSeats: parsed.seats.length > 0 ? parsed.seats : null,
          parsedQuantity: parsed.quantity,
          parsedSourceType: 'ONLINE',
          confidence: ocrConfidence !== null ? Math.round((ocrConfidence / 100) * 100) / 100 : parsed.confidence,
          warnings: parsed.warnings,
          status: duplicateReason ? 'DUPLICATE' : 'PENDING_REVIEW',
        });

        results.push({ item, previewUrl, parsed, duplicateReason });
        onProgress?.({ ...base, stage: 'done', ocrProgress: 1 });
      } catch (error) {
        onProgress?.({
          ...base,
          stage: 'error',
          ocrProgress: 0,
          error: error instanceof Error ? error.message : 'Error al procesar la imagen',
        });
      }
    }

    await this.importRepo.updateBatch(batch.id, {
      totalItems: results.length,
      duplicateItems: results.filter((r) => r.duplicateReason).length,
      status: 'REVIEWING',
    });

    return results;
  }

  /** Funciones disponibles para una fecha (para asociar el comprobante). */
  async getShowtimesForDate(date: string): Promise<ShowtimeDTO[]> {
    return this.showtimeRepo.getByDate(date);
  }

  /**
   * Aprueba un item: registra el ticket (y asientos) en una transacción
   * y actualiza el estado del item de importación.
   */
  async approveItem(
    item: ImportBatchItemRow,
    showtimeId: string,
    overrides: ApproveOverrides,
    userId: string
  ): Promise<RegisterTicketInput> {
    const seats = overrides.seats ?? item.parsedSeats ?? [];
    const externalCode = overrides.externalCode ?? item.qrExternalCode;
    const ticketNumber =
      overrides.ticketNumber ??
      item.parsedTicketNumber ??
      `WEB-${item.imageSha256.slice(0, 8).toUpperCase()}`;

    const input: RegisterTicketInput = {
      showtimeId,
      ticketNumber,
      externalCode,
      sourceType: 'ONLINE',
      customerName: overrides.customerName ?? item.parsedCustomerName,
      seats,
      ocrConfidence: item.confidence,
      ocrRawText: item.ocrRawText,
      imageSha256: item.imageSha256,
      requiresReview: false,
    };

    await this.ticketRepo.registerTicket(input);

    await this.importRepo.updateItem(item.id, {
      status: 'APPROVED',
      reviewedBy: userId,
      parsedMovieTitle: overrides.movieTitle ?? item.parsedMovieTitle,
      parsedRoomNumber: overrides.roomNumber ?? item.parsedRoomNumber,
      parsedShowDate: overrides.showDate ?? item.parsedShowDate,
      parsedShowTime: overrides.showTime ?? item.parsedShowTime,
      parsedSeats: seats.length > 0 ? seats : null,
      parsedQuantity: overrides.quantity ?? item.parsedQuantity,
      parsedTicketNumber: ticketNumber,
      parsedCustomerName: overrides.customerName ?? item.parsedCustomerName,
      qrExternalCode: externalCode,
    });

    return input;
  }

  async rejectItem(item: ImportBatchItemRow, userId: string): Promise<void> {
    await this.importRepo.updateItem(item.id, { status: 'REJECTED', reviewedBy: userId });
  }

  async listPendingItems(): Promise<ImportBatchItemRow[]> {
    return this.importRepo.listPendingItems();
  }
}
