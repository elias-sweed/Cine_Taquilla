import type { TicketStatus } from '../shared/types/TicketStatus';
import type { TicketSource } from '../shared/types/TicketSource';
import { TicketNumber } from '../shared/value-objects/TicketNumber';
import { ExternalCode } from '../shared/value-objects/ExternalCode';
import { DomainError } from '../shared/errors/DomainError';

export interface TicketProps {
  id?: string;
  showtimeId: string;
  ticketNumber: string;
  externalCode?: string | null;
  sourceType: TicketSource;
  customerName?: string | null;
  quantity: number;
  status?: TicketStatus;
  ocrConfidence?: number | null;
  ocrRawText?: string | null;
  imageUrl?: string | null;
  imageSha256?: string | null;
  requiresReview?: boolean;
  reviewNotes?: string | null;
  createdBy?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Ticket {
  readonly id: string;
  readonly showtimeId: string;
  readonly ticketNumber: TicketNumber;
  readonly externalCode: ExternalCode;
  readonly sourceType: TicketSource;
  readonly customerName: string | null;
  readonly quantity: number;
  readonly status: TicketStatus;
  readonly ocrConfidence: number | null;
  readonly ocrRawText: string | null;
  readonly imageUrl: string | null;
  readonly imageSha256: string | null;
  readonly requiresReview: boolean;
  readonly reviewNotes: string | null;
  readonly createdBy: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  constructor(props: TicketProps) {
    this.id = props.id ?? crypto.randomUUID();
    this.showtimeId = props.showtimeId;
    this.ticketNumber = new TicketNumber(props.ticketNumber);
    this.externalCode = new ExternalCode(props.externalCode ?? null);
    this.sourceType = props.sourceType;
    this.customerName = props.customerName ?? null;
    this.quantity = props.quantity;
    this.status = props.status ?? 'REGISTERED';
    this.ocrConfidence = props.ocrConfidence ?? null;
    this.ocrRawText = props.ocrRawText ?? null;
    this.imageUrl = props.imageUrl ?? null;
    this.imageSha256 = props.imageSha256 ?? null;
    this.requiresReview = props.requiresReview ?? false;
    this.reviewNotes = props.reviewNotes ?? null;
    this.createdBy = props.createdBy ?? null;
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? new Date();
  }

  static create(props: TicketProps): Ticket {
    if (props.quantity <= 0) {
      throw new DomainError('INVALID_QUANTITY', 'La cantidad debe ser mayor que cero');
    }
    if (!props.ticketNumber || props.ticketNumber.trim().length === 0) {
      throw new DomainError('INVALID_TICKET_NUMBER', 'El número de ticket es obligatorio');
    }
    return new Ticket(props);
  }

  markAsCheckedIn(): Ticket {
    if (this.status === 'CHECKED_IN') {
      return this;
    }
    return new Ticket({
      id: this.id,
      showtimeId: this.showtimeId,
      ticketNumber: this.ticketNumber.value,
      externalCode: this.externalCode.value,
      sourceType: this.sourceType,
      customerName: this.customerName,
      quantity: this.quantity,
      status: 'CHECKED_IN',
      ocrConfidence: this.ocrConfidence,
      ocrRawText: this.ocrRawText,
      imageUrl: this.imageUrl,
      imageSha256: this.imageSha256,
      requiresReview: this.requiresReview,
      reviewNotes: this.reviewNotes,
      createdBy: this.createdBy,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }

  markAsRejected(): Ticket {
    if (this.status === 'CHECKED_IN') {
      throw new DomainError('CANNOT_REJECT_CHECKED_IN', 'No se puede rechazar un ticket ya ingresado');
    }
    return new Ticket({
      id: this.id,
      showtimeId: this.showtimeId,
      ticketNumber: this.ticketNumber.value,
      externalCode: this.externalCode.value,
      sourceType: this.sourceType,
      customerName: this.customerName,
      quantity: this.quantity,
      status: 'REJECTED',
      ocrConfidence: this.ocrConfidence,
      ocrRawText: this.ocrRawText,
      imageUrl: this.imageUrl,
      imageSha256: this.imageSha256,
      requiresReview: this.requiresReview,
      reviewNotes: this.reviewNotes,
      createdBy: this.createdBy,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }

  markAsCancelled(): Ticket {
    if (this.status === 'CHECKED_IN') {
      throw new DomainError('CANNOT_CANCEL_CHECKED_IN', 'No se puede cancelar un ticket ya ingresado');
    }
    return new Ticket({
      id: this.id,
      showtimeId: this.showtimeId,
      ticketNumber: this.ticketNumber.value,
      externalCode: this.externalCode.value,
      sourceType: this.sourceType,
      customerName: this.customerName,
      quantity: this.quantity,
      status: 'CANCELLED',
      ocrConfidence: this.ocrConfidence,
      ocrRawText: this.ocrRawText,
      imageUrl: this.imageUrl,
      imageSha256: this.imageSha256,
      requiresReview: this.requiresReview,
      reviewNotes: this.reviewNotes,
      createdBy: this.createdBy,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }

  toPlainObject(): Record<string, unknown> {
    return {
      id: this.id,
      showtimeId: this.showtimeId,
      ticketNumber: this.ticketNumber.toString(),
      externalCode: this.externalCode.toString(),
      sourceType: this.sourceType,
      customerName: this.customerName,
      quantity: this.quantity,
      status: this.status,
      ocrConfidence: this.ocrConfidence,
      ocrRawText: this.ocrRawText,
      imageUrl: this.imageUrl,
      imageSha256: this.imageSha256,
      requiresReview: this.requiresReview,
      reviewNotes: this.reviewNotes,
      createdBy: this.createdBy,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }
}
