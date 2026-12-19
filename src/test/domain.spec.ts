import { describe, it, expect } from 'vitest';
import {
  Ticket,
  TicketSeat,
  Showtime,
  DomainError,
  TicketNumber,
  ExternalCode,
  SeatCode,
  isValidTicketStatus,
  ticketStatusLabel,
  canManageAccess,
  canReadDashboard,
} from '@/domain';

describe('Ticket', () => {
  it('debe crear un ticket con valores válidos', () => {
    const ticket = Ticket.create({
      showtimeId: 'showtime-1',
      ticketNumber: '03-B511-30851',
      sourceType: 'PHYSICAL',
      quantity: 2,
    });
    expect(ticket.ticketNumber.toString()).toBe('03-B511-30851');
    expect(ticket.sourceType).toBe('PHYSICAL');
    expect(ticket.quantity).toBe(2);
    expect(ticket.status).toBe('REGISTERED');
    expect(ticket.requiresReview).toBe(false);
  });

  it('debe rechazar cantidad cero o negativa', () => {
    expect(() =>
      Ticket.create({
        showtimeId: 'showtime-1',
        ticketNumber: '03-B511-30851',
        sourceType: 'PHYSICAL',
        quantity: 0,
      })
    ).toThrow(DomainError);
  });

  it('debe rechazar número de ticket vacío', () => {
    expect(() =>
      Ticket.create({
        showtimeId: 'showtime-1',
        ticketNumber: '',
        sourceType: 'PHYSICAL',
        quantity: 1,
      })
    ).toThrow();
  });

  it('markAsCheckedIn debe ser idempotente', () => {
    const ticket = Ticket.create({
      showtimeId: 'showtime-1',
      ticketNumber: '03-B511-30851',
      sourceType: 'ONLINE',
      externalCode: 'WP09I-------',
      quantity: 1,
    });
    const checkedOnce = ticket.markAsCheckedIn();
    const checkedTwice = checkedOnce.markAsCheckedIn();
    expect(checkedOnce.status).toBe('CHECKED_IN');
    expect(checkedTwice.status).toBe('CHECKED_IN');
    expect(checkedOnce.updatedAt.getTime()).toBe(checkedTwice.updatedAt.getTime());
  });

  it('no se puede rechazar un ticket ya ingresado', () => {
    const ticket = Ticket.create({
      showtimeId: 'showtime-1',
      ticketNumber: '03-B511-30851',
      sourceType: 'PHYSICAL',
      quantity: 1,
    }).markAsCheckedIn();
    expect(() => ticket.markAsRejected()).toThrow(DomainError);
  });

  it('no se puede cancelar un ticket ya ingresado', () => {
    const ticket = Ticket.create({
      showtimeId: 'showtime-1',
      ticketNumber: '03-B511-30851',
      sourceType: 'PHYSICAL',
      quantity: 1,
    }).markAsCheckedIn();
    expect(() => ticket.markAsCancelled()).toThrow(DomainError);
  });

  it('toPlainObject debe serializar correctamente', () => {
    const ticket = Ticket.create({
      showtimeId: 'showtime-1',
      ticketNumber: '03-B511-30851',
      sourceType: 'ONLINE',
      externalCode: 'WP09I-------',
      quantity: 2,
      customerName: 'Angie Romero',
    });
    const plain = ticket.toPlainObject();
    expect(plain.ticketNumber).toBe('03-B511-30851');
    expect(plain.externalCode).toBe('WP09I-------');
    expect(plain.customerName).toBe('Angie Romero');
    expect(plain.quantity).toBe(2);
  });
});

describe('TicketSeat', () => {
  it('debe crear un asiento y marcarlo como ingresado', () => {
    const seat = TicketSeat.create({
      ticketId: 'ticket-1',
      seatCode: 'H08',
      showtimeId: 'showtime-1',
    });
    expect(seat.seatCode.toString()).toBe('H08');
    expect(seat.isCheckedIn).toBe(false);

    const checkedIn = seat.markAsCheckedIn('operador-1');
    expect(checkedIn.isCheckedIn).toBe(true);
    expect(checkedIn.checkedInBy).toBe('operador-1');
    expect(checkedIn.checkedInAt).toBeInstanceOf(Date);
  });

  it('no se puede hacer check-in dos veces al mismo asiento', () => {
    const seat = TicketSeat.create({
      ticketId: 'ticket-1',
      seatCode: 'H08',
      showtimeId: 'showtime-1',
    }).markAsCheckedIn('operador-1');
    expect(() => seat.markAsCheckedIn('operador-2')).toThrow(DomainError);
  });

  it('SeatCode normaliza a mayúsculas', () => {
    const seat = SeatCode.create('h09');
    expect(seat.toString()).toBe('H09');
  });
});

describe('Showtime', () => {
  it('debe crear una función válida', () => {
    const showtime = Showtime.create({
      movieId: 'movie-1',
      roomId: 'room-1',
      showDate: '2026-12-18',
      showTime: '18:10',
    });
    expect(showtime.showDate).toBe('2026-12-18');
    expect(showtime.showTime).toBe('18:10');
    expect(showtime.isActive).toBe(true);
  });

  it('debe rechazar fecha con formato inválido', () => {
    expect(() =>
      Showtime.create({
        movieId: 'movie-1',
        roomId: 'room-1',
        showDate: '18-12-2026',
        showTime: '18:10',
      })
    ).toThrow(DomainError);
  });

  it('debe rechazar hora con formato inválido', () => {
    expect(() =>
      Showtime.create({
        movieId: 'movie-1',
        roomId: 'room-1',
        showDate: '2026-12-18',
        showTime: '25:00',
      })
    ).toThrow(DomainError);
  });
});

describe('Value objects', () => {
  it('TicketNumber debe validar longitud mínima', () => {
    expect(() => TicketNumber.create('AB')).toThrow();
    expect(TicketNumber.create('03-B511-30851').toString()).toBe('03-B511-30851');
  });

  it('ExternalCode debe aceptar null', () => {
    const code = ExternalCode.create(null);
    expect(code.isPresent()).toBe(false);
    expect(code.toString()).toBe(null);
  });

  it('ExternalCode debe aceptar string vacío como null', () => {
    const code = ExternalCode.create('   ');
    expect(code.isPresent()).toBe(false);
  });
});

describe('Type helpers', () => {
  it('isValidTicketStatus debe validar estados', () => {
    expect(isValidTicketStatus('REGISTERED')).toBe(true);
    expect(isValidTicketStatus('CHECKED_IN')).toBe(true);
    expect(isValidTicketStatus('INVALIDO')).toBe(false);
  });

  it('ticketStatusLabel debe retornar etiqueta', () => {
    expect(ticketStatusLabel('CHECKED_IN')).toBe('Ingresado');
  });

  it('canManageAccess debe validar roles', () => {
    expect(canManageAccess('ACCESS_OPERATOR')).toBe(true);
    expect(canManageAccess('TICKET_OPERATOR')).toBe(false);
    expect(canManageAccess('ADMIN')).toBe(true);
  });

  it('canReadDashboard debe validar roles', () => {
    expect(canReadDashboard('ADMIN')).toBe(true);
    expect(canReadDashboard('SUPERVISOR')).toBe(true);
    expect(canReadDashboard('ACCESS_OPERATOR')).toBe(false);
  });
});
