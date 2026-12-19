import { getSupabaseClient } from '../../supabase/client';
import { DomainError } from '../../../domain/shared/errors/DomainError';
import type {
  ImportBatchRow,
  ImportBatchItemRow,
} from '../../../application/shared/types/TicketTypes';

interface BatchDbRow {
  id: string;
  created_by: string;
  total_items: number;
  imported_items: number;
  rejected_items: number;
  duplicate_items: number;
  status: ImportBatchRow['status'];
  created_at: string;
  completed_at: string | null;
}

interface ItemDbRow {
  id: string;
  batch_id: string;
  image_url: string;
  image_sha256: string;
  qr_external_code: string | null;
  ocr_raw_text: string | null;
  parsed_ticket_number: string | null;
  parsed_customer_name: string | null;
  parsed_movie_title: string | null;
  parsed_branch_name: string | null;
  parsed_room_number: string | null;
  parsed_show_date: string | null;
  parsed_show_time: string | null;
  parsed_seats: string[] | null;
  parsed_quantity: number | null;
  parsed_source_type: string | null;
  confidence: number | null;
  warnings: string[] | null;
  status: ImportBatchItemRow['status'];
  created_at: string;
}

const mapBatch = (row: BatchDbRow): ImportBatchRow => ({
  id: row.id,
  createdBy: row.created_by,
  totalItems: row.total_items,
  importedItems: row.imported_items,
  rejectedItems: row.rejected_items,
  duplicateItems: row.duplicate_items,
  status: row.status,
  createdAt: row.created_at,
  completedAt: row.completed_at,
});

const mapItem = (row: ItemDbRow): ImportBatchItemRow => ({
  id: row.id,
  batchId: row.batch_id,
  imageUrl: row.image_url,
  imageSha256: row.image_sha256,
  qrExternalCode: row.qr_external_code,
  ocrRawText: row.ocr_raw_text,
  parsedTicketNumber: row.parsed_ticket_number,
  parsedCustomerName: row.parsed_customer_name,
  parsedMovieTitle: row.parsed_movie_title,
  parsedBranchName: row.parsed_branch_name,
  parsedRoomNumber: row.parsed_room_number,
  parsedShowDate: row.parsed_show_date,
  parsedShowTime: row.parsed_show_time,
  parsedSeats: row.parsed_seats,
  parsedQuantity: row.parsed_quantity,
  parsedSourceType: row.parsed_source_type,
  confidence: row.confidence,
  warnings: row.warnings,
  status: row.status,
  createdAt: row.created_at,
});

export interface CreateImportItemInput {
  batchId: string;
  imageUrl: string;
  imageSha256: string;
  qrExternalCode?: string | null;
  ocrRawText: string | null;
  parsedTicketNumber: string | null;
  parsedCustomerName: string | null;
  parsedMovieTitle: string | null;
  parsedBranchName: string | null;
  parsedRoomNumber: string | null;
  parsedShowDate: string | null;
  parsedShowTime: string | null;
  parsedSeats: string[] | null;
  parsedQuantity: number | null;
  parsedSourceType: string | null;
  confidence: number | null;
  warnings: string[];
  status: ImportBatchItemRow['status'];
}

export class SupabaseImportRepository {
  async createBatch(createdBy: string): Promise<ImportBatchRow> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('ticket_import_batches')
      .insert({ created_by: createdBy, status: 'PENDING' })
      .select()
      .single();
    if (error) {throw new DomainError('IMPORT_BATCH_ERROR', error.message);}
    return mapBatch(data as BatchDbRow);
  }

  async addItem(input: CreateImportItemInput): Promise<ImportBatchItemRow> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('ticket_import_items')
      .insert({
        batch_id: input.batchId,
        image_url: input.imageUrl,
        image_sha256: input.imageSha256,
        qr_external_code: input.qrExternalCode ?? null,
        ocr_raw_text: input.ocrRawText,
        parsed_ticket_number: input.parsedTicketNumber,
        parsed_customer_name: input.parsedCustomerName,
        parsed_movie_title: input.parsedMovieTitle,
        parsed_branch_name: input.parsedBranchName,
        parsed_room_number: input.parsedRoomNumber,
        parsed_show_date: input.parsedShowDate,
        parsed_show_time: input.parsedShowTime,
        parsed_seats: input.parsedSeats,
        parsed_quantity: input.parsedQuantity,
        parsed_source_type: input.parsedSourceType,
        confidence: input.confidence,
        warnings: input.warnings,
        status: input.status,
      })
      .select()
      .single();
    if (error) {throw new DomainError('IMPORT_ITEM_ERROR', error.message);}
    return mapItem(data as ItemDbRow);
  }

  async updateItem(
    id: string,
    updates: Partial<{
      status: ImportBatchItemRow['status'];
      reviewedBy: string;
      parsedMovieTitle: string | null;
      parsedRoomNumber: string | null;
      parsedShowDate: string | null;
      parsedShowTime: string | null;
      parsedSeats: string[] | null;
      parsedQuantity: number | null;
      parsedTicketNumber: string | null;
      parsedCustomerName: string | null;
      qrExternalCode: string | null;
    }>
  ): Promise<void> {
    const supabase = getSupabaseClient();
    const payload: Record<string, unknown> = {};
    if (updates.status !== undefined) { payload.status = updates.status; }
    if (updates.reviewedBy !== undefined) {
      payload.reviewed_by = updates.reviewedBy;
      payload.reviewed_at = new Date().toISOString();
    }
    if (updates.parsedMovieTitle !== undefined) { payload.parsed_movie_title = updates.parsedMovieTitle; }
    if (updates.parsedRoomNumber !== undefined) { payload.parsed_room_number = updates.parsedRoomNumber; }
    if (updates.parsedShowDate !== undefined) { payload.parsed_show_date = updates.parsedShowDate; }
    if (updates.parsedShowTime !== undefined) { payload.parsed_show_time = updates.parsedShowTime; }
    if (updates.parsedSeats !== undefined) { payload.parsed_seats = updates.parsedSeats; }
    if (updates.parsedQuantity !== undefined) { payload.parsed_quantity = updates.parsedQuantity; }
    if (updates.parsedTicketNumber !== undefined) { payload.parsed_ticket_number = updates.parsedTicketNumber; }
    if (updates.parsedCustomerName !== undefined) { payload.parsed_customer_name = updates.parsedCustomerName; }
    if (updates.qrExternalCode !== undefined) { payload.qr_external_code = updates.qrExternalCode; }

    const { error } = await supabase
      .from('ticket_import_items')
      .update(payload)
      .eq('id', id);
    if (error) {throw new DomainError('IMPORT_ITEM_UPDATE_ERROR', error.message);}
  }

  async updateBatch(
    id: string,
    updates: Partial<{
      totalItems: number;
      importedItems: number;
      rejectedItems: number;
      duplicateItems: number;
      status: ImportBatchRow['status'];
      completedAt: string | null;
    }>
  ): Promise<void> {
    const supabase = getSupabaseClient();
    const payload: Record<string, unknown> = {};
    if (updates.totalItems !== undefined) { payload.total_items = updates.totalItems; }
    if (updates.importedItems !== undefined) { payload.imported_items = updates.importedItems; }
    if (updates.rejectedItems !== undefined) { payload.rejected_items = updates.rejectedItems; }
    if (updates.duplicateItems !== undefined) { payload.duplicate_items = updates.duplicateItems; }
    if (updates.status !== undefined) { payload.status = updates.status; }
    if (updates.completedAt !== undefined) { payload.completed_at = updates.completedAt; }

    const { error } = await supabase
      .from('ticket_import_batches')
      .update(payload)
      .eq('id', id);
    if (error) {throw new DomainError('IMPORT_BATCH_UPDATE_ERROR', error.message);}
  }

  /** Items pendientes de revisión (de cualquier lote), más antiguos primero. */
  async listPendingItems(limit = 50): Promise<ImportBatchItemRow[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('ticket_import_items')
      .select('*')
      .in('status', ['PENDING_REVIEW', 'DUPLICATE'])
      .order('created_at', { ascending: true })
      .limit(limit);
    if (error) {throw new DomainError('IMPORT_ITEM_FETCH_ERROR', error.message);}
    return ((data ?? []) as ItemDbRow[]).map(mapItem);
  }

  /** Verifica duplicados de imagen ya importada. */
  async existsByImageSha(imageSha256: string): Promise<boolean> {
    const supabase = getSupabaseClient();
    const { count, error } = await supabase
      .from('ticket_import_items')
      .select('*', { count: 'exact', head: true })
      .eq('image_sha256', imageSha256)
      .neq('status', 'REJECTED');
    if (error) {throw new DomainError('IMPORT_ITEM_FETCH_ERROR', error.message);}
    return (count ?? 0) > 0;
  }
}
