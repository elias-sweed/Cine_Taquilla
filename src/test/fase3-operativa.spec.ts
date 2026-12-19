import { describe, it, expect } from 'vitest';
import { parseSeatsInput } from '@/shared/utils/seats';
import { dayRangeIso, todayLocalIsoDate, formatTime } from '@/shared/utils/dates';
import { matchShowtimes } from '@/infrastructure/services/TicketImportPipeline';
import { TesseractOcrProvider } from '@/infrastructure/providers/ocr';
import {
  canImportTickets,
  canManageAccess,
  canReviewOCR,
} from '@/domain/shared/types/UserRole';
import type { ShowtimeDTO } from '@/application/shared/types/CinemaTypes';

const showtime = (overrides: Partial<ShowtimeDTO>): ShowtimeDTO => ({
  id: crypto.randomUUID(),
  movieId: 'movie-1',
  movieTitle: 'CAPITAN AMERICA',
  roomId: 'room-1',
  roomNumber: '3',
  showDate: '2026-12-18',
  showTime: '18:10:00',
  endTime: null,
  isActive: true,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
  ...overrides,
});

describe('parseSeatsInput', () => {
  it('normaliza asientos con espacios, guiones y minúsculas', () => {
    expect(parseSeatsInput('F 5, f-6; H08')).toEqual(['F5', 'F6', 'H8']);
  });

  it('elimina duplicados', () => {
    expect(parseSeatsInput('A1, A1, a-1')).toEqual(['A1']);
  });

  it('devuelve vacío para texto sin asientos', () => {
    expect(parseSeatsInput('')).toEqual([]);
    expect(parseSeatsInput('sin asientos')).toEqual([]);
  });
});

describe('utilidades de fecha', () => {
  it('todayLocalIsoDate tiene formato yyyy-mm-dd', () => {
    expect(todayLocalIsoDate()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('dayRangeIso cubre exactamente 24 horas', () => {
    const { startIso, endIso } = dayRangeIso('2026-12-18');
    const diff = new Date(endIso).getTime() - new Date(startIso).getTime();
    expect(diff).toBe(24 * 60 * 60 * 1000);
  });

  it('formatTime recorta a HH:mm', () => {
    expect(formatTime('18:10:00')).toBe('18:10');
    expect(formatTime('18:10')).toBe('18:10');
    expect(formatTime(null)).toBe('');
  });
});

describe('matchShowtimes', () => {
  it('prioriza la función con sala, película y hora coincidentes', () => {
    const target = showtime({ roomNumber: '3', movieTitle: 'CAPITAN AMERICA', showTime: '18:10:00' });
    const other = showtime({ roomNumber: '1', movieTitle: 'DUNE', showTime: '15:00:00' });
    const result = matchShowtimes(
      { movieTitle: 'CAPITAN AMERICA', roomNumber: '3', showTime: '18:10' },
      [other, target]
    );
    expect(result[0]?.id).toBe(target.id);
  });

  it('no devuelve coincidencias cuando no hay relación', () => {
    const other = showtime({ roomNumber: '1', movieTitle: 'DUNE', showTime: '15:00:00' });
    const result = matchShowtimes(
      { movieTitle: 'OTRA COSA', roomNumber: '6', showTime: '21:00' },
      [other]
    );
    expect(result).toHaveLength(0);
  });

  it('tolera tildes y mayúsculas en el título', () => {
    const target = showtime({ movieTitle: 'PELÍCULA ÑANDÚ', roomNumber: '2' });
    const result = matchShowtimes(
      { movieTitle: 'pelicula nandu', roomNumber: '2', showTime: null },
      [target]
    );
    expect(result[0]?.id).toBe(target.id);
  });
});

describe('TesseractOcrProvider', () => {
  it('detecta el motor OCR cuando tesseract.js está instalado', async () => {
    const provider = new TesseractOcrProvider();
    expect(await provider.isAvailable()).toBe(true);
  });
});

describe('permisos por rol', () => {
  it('solo taquilla y supervisión importan tickets', () => {
    expect(canImportTickets('TICKET_OPERATOR')).toBe(true);
    expect(canImportTickets('SUPERVISOR')).toBe(true);
    expect(canImportTickets('ADMIN')).toBe(true);
    expect(canImportTickets('ACCESS_OPERATOR')).toBe(false);
  });

  it('solo acceso y supervisión registran ingresos', () => {
    expect(canManageAccess('ACCESS_OPERATOR')).toBe(true);
    expect(canManageAccess('SUPERVISOR')).toBe(true);
    expect(canManageAccess('ADMIN')).toBe(true);
    expect(canManageAccess('TICKET_OPERATOR')).toBe(false);
  });

  it('revisión OCR para taquilla y supervisión', () => {
    expect(canReviewOCR('TICKET_OPERATOR')).toBe(true);
    expect(canReviewOCR('ACCESS_OPERATOR')).toBe(false);
  });
});
