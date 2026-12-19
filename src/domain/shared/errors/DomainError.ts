export class DomainError extends Error {
  readonly code: string;
  readonly context?: Record<string, unknown>;

  constructor(code: string, message: string, context?: Record<string, unknown>) {
    super(message);
    this.name = 'DomainError';
    this.code = code;
    this.context = context;
    Object.setPrototypeOf(this, DomainError.prototype);
  }
}

export class TicketNotFoundError extends DomainError {
  constructor(identifier: string) {
    super(
      'TICKET_NOT_FOUND',
      `No se encontró el ticket con identificador: ${identifier}`,
      { identifier }
    );
    this.name = 'TicketNotFoundError';
  }
}

export class DuplicateTicketError extends DomainError {
  constructor(identifier: string, field: string) {
    super(
      'DUPLICATE_TICKET',
      `El ticket ya existe con el ${field}: ${identifier}`,
      { identifier, field }
    );
    this.name = 'DuplicateTicketError';
  }
}

export class InvalidTicketStateError extends DomainError {
  constructor(ticketId: string, currentStatus: string, expectedStatus: string) {
    super(
      'INVALID_TICKET_STATE',
      `El ticket ${ticketId} está en estado '${currentStatus}', se esperaba '${expectedStatus}'`,
      { ticketId, currentStatus, expectedStatus }
    );
    this.name = 'InvalidTicketStateError';
  }
}

export class InvalidShowtimeError extends DomainError {
  constructor(message: string, context?: Record<string, unknown>) {
    super('INVALID_SHOWTIME', message, context);
    this.name = 'InvalidShowtimeError';
  }
}

export class SeatAlreadyUsedError extends DomainError {
  constructor(seatCode: string, showtimeId: string) {
    super(
      'SEAT_ALREADY_USED',
      `El asiento ${seatCode} ya está ocupado en la función ${showtimeId}`,
      { seatCode, showtimeId }
    );
    this.name = 'SeatAlreadyUsedError';
  }
}

export class InvalidShowtimeCombinationError extends DomainError {
  constructor(roomId: string, showDate: string, showTime: string) {
    super(
      'INVALID_SHOWTIME_COMBINATION',
      `Ya existe una función en la sala ${roomId} el ${showDate} a las ${showTime}`,
      { roomId, showDate, showTime }
    );
    this.name = 'InvalidShowtimeCombinationError';
  }
}

export class BusinessRuleViolationError extends DomainError {
  constructor(rule: string, message: string, context?: Record<string, unknown>) {
    super('BUSINESS_RULE_VIOLATION', message, { rule, ...context });
    this.name = 'BusinessRuleViolationError';
  }
}

export const isDomainError = (error: unknown): error is DomainError => {
  return error instanceof DomainError;
};
