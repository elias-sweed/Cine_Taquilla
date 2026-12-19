import { describe, it, expect } from 'vitest';
import {
  DomainError,
  TicketNotFoundError,
  DuplicateTicketError,
  InvalidTicketStateError,
  InvalidShowtimeError,
  SeatAlreadyUsedError,
  BusinessRuleViolationError,
  isDomainError,
} from '@/domain';

describe('DomainError', () => {
  it('debe crear un error con código y mensaje', () => {
    const error = new DomainError('TEST_CODE', 'Mensaje de prueba', { key: 'value' });
    expect(error.name).toBe('DomainError');
    expect(error.code).toBe('TEST_CODE');
    expect(error.message).toBe('Mensaje de prueba');
    expect(error.context).toEqual({ key: 'value' });
  });

  it('debe ser una instancia de Error', () => {
    const error = new DomainError('TEST_CODE', 'Mensaje');
    expect(error).toBeInstanceOf(Error);
  });
});

describe('TicketNotFoundError', () => {
  it('debe incluir el identificador en el contexto', () => {
    const error = new TicketNotFoundError('TICKET-123');
    expect(error.code).toBe('TICKET_NOT_FOUND');
    expect(error.context).toEqual({ identifier: 'TICKET-123' });
    expect(error.message).toContain('TICKET-123');
    expect(isDomainError(error)).toBe(true);
  });
});

describe('DuplicateTicketError', () => {
  it('debe incluir el campo duplicado en el contexto', () => {
    const error = new DuplicateTicketError('03-B511-30851', 'número de ticket');
    expect(error.code).toBe('DUPLICATE_TICKET');
    expect(error.context).toEqual({ identifier: '03-B511-30851', field: 'número de ticket' });
  });
});

describe('InvalidTicketStateError', () => {
  it('debe incluir estados actual y esperado', () => {
    const error = new InvalidTicketStateError('ticket-1', 'REGISTERED', 'CHECKED_IN');
    expect(error.code).toBe('INVALID_TICKET_STATE');
    expect(error.context).toEqual({ ticketId: 'ticket-1', currentStatus: 'REGISTERED', expectedStatus: 'CHECKED_IN' });
  });
});

describe('InvalidShowtimeError', () => {
  it('debe crear un error de función inválida', () => {
    const error = new InvalidShowtimeError('Función no encontrada');
    expect(error.code).toBe('INVALID_SHOWTIME');
    expect(error.message).toBe('Función no encontrada');
  });
});

describe('SeatAlreadyUsedError', () => {
  it('debe incluir asiento y función en el contexto', () => {
    const error = new SeatAlreadyUsedError('H08', 'showtime-1');
    expect(error.code).toBe('SEAT_ALREADY_USED');
    expect(error.context).toEqual({ seatCode: 'H08', showtimeId: 'showtime-1' });
  });
});

describe('BusinessRuleViolationError', () => {
  it('debe incluir la regla violada', () => {
    const error = new BusinessRuleViolationError('NO_DUPLICATE_CHECKIN', 'Ya fue ingresado');
    expect(error.code).toBe('BUSINESS_RULE_VIOLATION');
    expect(error.context).toEqual({ rule: 'NO_DUPLICATE_CHECKIN' });
  });
});

describe('isDomainError', () => {
  it('debe identificar correctamente errores de dominio', () => {
    const domainError = new DomainError('TEST', 'test');
    const regularError = new Error('regular');
    expect(isDomainError(domainError)).toBe(true);
    expect(isDomainError(regularError)).toBe(false);
    expect(isDomainError(null)).toBe(false);
  });
});
