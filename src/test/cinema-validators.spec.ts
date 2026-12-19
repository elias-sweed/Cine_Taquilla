import { describe, it, expect } from 'vitest';
import {
  showtimeSchema,
  ticketNumberSchema,
} from '@/shared/validators/schema';

describe('showtimeSchema', () => {
  it('debe aceptar función válida con fecha futura', () => {
    const result = showtimeSchema.safeParse({
      movieId: '550e8400-e29b-41d4-a716-446655440000',
      roomId: '660e8400-e29b-41d4-a716-446655440000',
      showDate: '2026-12-20',
      showTime: '18:10',
    });
    expect(result.success).toBe(true);
  });

  it('debe rechazar fecha con formato inválido', () => {
    const result = showtimeSchema.safeParse({
      movieId: '550e8400-e29b-41d4-a716-446655440000',
      roomId: '660e8400-e29b-41d4-a716-446655440000',
      showDate: '20-12-2026',
      showTime: '18:10',
    });
    expect(result.success).toBe(false);
  });

  it('debe rechazar hora con formato inválido', () => {
    const result = showtimeSchema.safeParse({
      movieId: '550e8400-e29b-41d4-a716-446655440000',
      roomId: '660e8400-e29b-41d4-a716-446655440000',
      showDate: '2026-12-20',
      showTime: '25:00',
    });
    expect(result.success).toBe(false);
  });

  it('debe aceptar función del mismo día (compra anticipada vs función)', () => {
    const result = showtimeSchema.safeParse({
      movieId: '550e8400-e29b-41d4-a716-446655440000',
      roomId: '660e8400-e29b-41d4-a716-446655440000',
      showDate: '2026-12-19',
      showTime: '18:10',
    });
    expect(result.success).toBe(true);
  });
});

describe('ticketNumberSchema', () => {
  it('debe aceptar número de ticket físico', () => {
    const result = ticketNumberSchema.safeParse({ ticketNumber: '03-B511-30851' });
    expect(result.success).toBe(true);
  });

  it('debe rechazar número vacío', () => {
    const result = ticketNumberSchema.safeParse({ ticketNumber: '' });
    expect(result.success).toBe(false);
  });
});
