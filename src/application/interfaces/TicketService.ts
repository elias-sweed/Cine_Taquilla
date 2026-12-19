import type { TicketDTO, CreateTicketInput, CheckInInput, CheckInResult, ImportTicketCandidate } from '../shared/types';

export interface TicketService {
  getTicketById(id: string): Promise<TicketDTO | null>;
  getTicketByNumber(ticketNumber: string): Promise<TicketDTO | null>;
  getTicketByExternalCode(externalCode: string): Promise<TicketDTO | null>;
  getTicketsByShowtime(showtimeId: string): Promise<TicketDTO[]>;
  createTicket(input: CreateTicketInput, createdBy: string): Promise<TicketDTO>;
  checkIn(input: CheckInInput): Promise<CheckInResult>;
  validateCheckInInput(input: CheckInInput): Promise<{ valid: boolean; errors: string[] }>;
}

export interface TicketImportService {
  createImportCandidate(candidate: ImportTicketCandidate): Promise<ImportTicketCandidate>;
  validateCandidate(candidate: ImportTicketCandidate): Promise<{ valid: boolean; warnings: string[] }>;
}
