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
