import { describe, it, expect } from 'vitest';
import { parseTicketReceipt } from '@/application/services/TicketReceiptParser';

const ONLINE_RECEIPT = `
CINEMARK TACNA
COMPROBANTE DE COMPRA ONLINE
Pedido: WP09I-------
Cliente: Angie Romero
Película: CAPITAN AMERICA
Sala: 3
Fecha: 18/12/2026
Hora: 18:10
Asientos: F5, F6, F7, F8
Total entradas: 4
`;

const PHYSICAL_TICKET = `
CINECONTROL
BOLETO DE ENTRADA
Nro: 03-B511-30851
Pelicula: AVENGERS DOOMSDAY
Sala 2
Fecha 2026-12-18 18:10
Butaca: H08
Total: 1
`;

describe('parseTicketReceipt', () => {
  it('extrae todos los campos de un comprobante online', () => {
    const parsed = parseTicketReceipt(ONLINE_RECEIPT);
    expect(parsed.movieTitle).toBe('CAPITAN AMERICA');
    expect(parsed.roomNumber).toBe('3');
    expect(parsed.showDate).toBe('2026-12-18');
    expect(parsed.showTime).toBe('18:10');
    expect(parsed.seats).toEqual(['F5', 'F6', 'F7', 'F8']);
    expect(parsed.externalCode).toBe('WP09I-------');
    expect(parsed.customerName).toBe('Angie Romero');
    expect(parsed.quantity).toBe(4);
    expect(parsed.confidence).toBe(1);
    expect(parsed.warnings).toHaveLength(0);
  });

  it('extrae un ticket físico con número y un asiento', () => {
    const parsed = parseTicketReceipt(PHYSICAL_TICKET);
    expect(parsed.ticketNumber).toBe('03-B511-30851');
    expect(parsed.movieTitle).toBe('AVENGERS DOOMSDAY');
    expect(parsed.roomNumber).toBe('2');
    expect(parsed.showDate).toBe('2026-12-18');
    expect(parsed.showTime).toBe('18:10');
    expect(parsed.seats).toEqual(['H8']);
    expect(parsed.quantity).toBe(1);
  });

  it('no inventa datos cuando el texto está vacío', () => {
    const parsed = parseTicketReceipt('');
    expect(parsed.movieTitle).toBeNull();
    expect(parsed.roomNumber).toBeNull();
    expect(parsed.showDate).toBeNull();
    expect(parsed.showTime).toBeNull();
    expect(parsed.seats).toEqual([]);
    expect(parsed.externalCode).toBeNull();
    expect(parsed.ticketNumber).toBeNull();
    expect(parsed.confidence).toBe(0);
    expect(parsed.warnings.length).toBeGreaterThan(0);
  });

  it('rechaza fechas imposibles', () => {
    const parsed = parseTicketReceipt('Fecha: 45/13/2026');
    expect(parsed.showDate).toBeNull();
  });

  it('rechaza horas imposibles', () => {
    const parsed = parseTicketReceipt('Hora: 25:99');
    expect(parsed.showTime).toBeNull();
  });

  it('advierte cuando la cantidad no coincide con los asientos', () => {
    const parsed = parseTicketReceipt(`
Película: DUNE
Sala: 1
Fecha: 01/02/2026 19:00
Asientos: A1, A2
Total: 3
`);
    expect(parsed.warnings.some((w) => w.includes('no coincide'))).toBe(true);
  });

  it('acepta fechas en formato ISO y con nombre de mes', () => {
    expect(parseTicketReceipt('Fecha: 2026-05-09').showDate).toBe('2026-05-09');
    expect(parseTicketReceipt('Fecha: 9 de mayo de 2026').showDate).toBe('2026-05-09');
  });

  it('normaliza asientos con espacio o guion', () => {
    const parsed = parseTicketReceipt('Asientos: F 5, f-6');
    expect(parsed.seats).toEqual(['F5', 'F6']);
  });

  // ============================================
  // Formatos reales del cine
  // ============================================

  it('app online CineStar: código, butacas, fecha con mes abreviado, hora pm y cantidad', () => {
    const parsed = parseTicketReceipt(`
CINE STAR
MULTICINES
TARAPOTO
Av. Perú 594, Tarapoto 22201
CÓDIGO: MCZ5G7GB1C
AVENGERS DOOMSDAY (DOB) (R)
BUTACAS
SALA 01: B03,B04,B02,B01
FECHA Y HORA (FUNCIÓN)
vie. 18 dic, 2026 · 11:20:pm
CANTIDAD
(4) ADULTO
Total S/46.00
`);
    expect(parsed.externalCode).toBe('MCZ5G7GB1C');
    expect(parsed.movieTitle).toBe('AVENGERS DOOMSDAY (DOB) (R)');
    expect(parsed.roomNumber).toBe('01');
    expect(parsed.seats).toEqual(['B3', 'B4', 'B2', 'B1']);
    expect(parsed.showDate).toBe('2026-12-18');
    expect(parsed.showTime).toBe('23:20');
    expect(parsed.quantity).toBe(4);
  });

  it('correo online: etiquetas Película/Sala/Fecha ISO/Butaca/Hora/Código', () => {
    const parsed = parseTicketReceipt(`
RESUMEN DE TU COMPRA
Cliente: Angie Romero Saenz
Película: AVENGERS DOOMSDAY (DOB) (R)
Sede: TARAPOTO
Sala: 02
Fecha: 2026-12-18
Butaca: H09, H08
Hora: 18:10:00
CÓDIGO: MCZ57C421C
`);
    expect(parsed.movieTitle).toBe('AVENGERS DOOMSDAY (DOB) (R)');
    expect(parsed.roomNumber).toBe('02');
    expect(parsed.showDate).toBe('2026-12-18');
    expect(parsed.showTime).toBe('18:10');
    expect(parsed.seats).toEqual(['H9', 'H8']);
    expect(parsed.externalCode).toBe('MCZ57C421C');
    expect(parsed.customerName).toBe('Angie Romero Saenz');
    expect(parsed.quantity).toBe(2);
  });

  it('ticket físico TumiSoft: prefiere la fecha/hora de la FUNCIÓN, sala, inicio y reservas', () => {
    const parsed = parseTicketReceipt(`
8/10/2026, 15:40:11 TICKET # 03-B511-30851
16/12/26-MIE:FUNCION(00:01) 01
AVENGERS DOOMSDAY (DOB) (R)
DURACION: 165' HORA DE INICIO -> 00:01
RESERVAS: F15, F14
`);
    expect(parsed.ticketNumber).toBe('03-B511-30851');
    // No debe tomar la fecha de impresión (8/10/2026)
    expect(parsed.showDate).toBe('2026-12-16');
    expect(parsed.showTime).toBe('00:01');
    expect(parsed.roomNumber).toBe('01');
    expect(parsed.seats).toEqual(['F15', 'F14']);
    expect(parsed.quantity).toBe(2);
    expect(parsed.movieTitle).toBe('AVENGERS DOOMSDAY (DOB) (R)');
  });
});
