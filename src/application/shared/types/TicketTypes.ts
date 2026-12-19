export interface TicketDTO {
  id: string;
  showtimeId: string;
  ticketNumber: string;
  externalCode: string | null;
  sourceType: 'PHYSICAL' | 'ONLINE';
  customerName: string | null;
  quantity: number;
  status: string;
  ocrConfidence: number | null;
  ocrRawText: string | null;
  imageUrl: string | null;
  imageSha256: string | null;
  requiresReview: boolean;
  reviewNotes: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TicketSeatDTO {
  id: string;
  ticketId: string;
  seatCode: string;
  showtimeId: string;
  isCheckedIn: boolean;
  checkedInAt: string | null;
  checkedInBy: string | null;
}

export interface CreateTicketInput {
  showtimeId: string;
  ticketNumber: string;
  externalCode?: string | null;
  sourceType: 'PHYSICAL' | 'ONLINE';
  customerName?: string | null;
  quantity: number;
  seats: string[];
}

export interface CheckInInput {
  ticketIdentifier: string;
  showtimeId: string;
  checkedInBy: string;
}

export interface CheckInResult {
  success: boolean;
  ticket: TicketDTO | null;
  message: string;
  errorCode: string | null;
}

export interface ImportTicketCandidate {
  externalCode: string | null;
  ticketNumber: string | null;
  customerName: string | null;
  movieTitle: string | null;
  branchName: string | null;
  roomNumber: string | null;
  showDate: string | null;
  showTime: string | null;
  seats: string[];
  quantity: number | null;
  sourceType: 'PHYSICAL' | 'ONLINE' | null;
  confidence: number | null;
  warnings: string[];
  ocrRawText: string | null;
  imageUrl: string | null;
  imageSha256: string | null;
}

// ============================================
// FASE 3 - Registro y asistencia
// ============================================

export interface RegisterTicketInput {
  showtimeId: string;
  ticketNumber: string;
  externalCode?: string | null;
  sourceType: 'PHYSICAL' | 'ONLINE';
  customerName?: string | null;
  seats: string[];
  ocrConfidence?: number | null;
  ocrRawText?: string | null;
  imageSha256?: string | null;
  requiresReview?: boolean;
}

export interface RegisteredTicketRow {
  id: string;
  showtime_id: string;
  ticket_number: string | null;
  external_code: string | null;
  source_type: 'PHYSICAL' | 'ONLINE';
  customer_name: string | null;
  quantity: number;
  status: string;
  requires_review: boolean;
  created_by: string | null;
  created_at: string;
}

export interface ShowtimeSummaryRow {
  showtimeId: string;
  showDate: string;
  showTime: string;
  roomId: string;
  roomNumber: string;
  movieId: string;
  movieTitle: string;
  ticketsRegistered: number;
  entriesRegistered: number;
  checkedIn: number;
  pending: number;
}

export interface TodayTotals {
  physicalEntries: number;
  onlineEntries: number;
  checkedIn: number;
  pending: number;
}

export interface TicketWithSeats {
  id: string;
  showtimeId: string;
  ticketNumber: string | null;
  externalCode: string | null;
  sourceType: 'PHYSICAL' | 'ONLINE';
  customerName: string | null;
  quantity: number;
  status: string;
  seats: SeatRow[];
}

export interface SeatRow {
  id: string;
  seatCode: string;
  isCheckedIn: boolean;
}

export interface CheckInResultRow {
  id: string;
  ticketId: string;
  ticketSeatId: string | null;
  showtimeId: string;
  checkedInAt: string;
  checkedInBy: string;
}

export interface ImportBatchItemRow {
  id: string;
  batchId: string;
  imageUrl: string;
  imageSha256: string;
  qrExternalCode: string | null;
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
  warnings: string[] | null;
  status: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'DUPLICATE';
  createdAt: string;
}

export interface ImportBatchRow {
  id: string;
  createdBy: string;
  totalItems: number;
  importedItems: number;
  rejectedItems: number;
  duplicateItems: number;
  status: 'PENDING' | 'REVIEWING' | 'COMPLETED' | 'PARTIAL' | 'FAILED';
  createdAt: string;
  completedAt: string | null;
}
