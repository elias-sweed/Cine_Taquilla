import { describe, it, expect } from 'vitest';
import {
  loginSchema,
  registerSchema,
  ticketNumberSchema,
  showtimeSchema,
} from '@/shared/validators/schema';
import { isValidEmail, isValidPhone, formatSeatCode, formatTicketNumber } from '@/shared/utils';

describe('loginSchema', () => {
  it('debe aceptar credenciales válidas', () => {
    const result = loginSchema.safeParse({ email: 'test@cine.com', password: 'password123' });
    expect(result.success).toBe(true);
  });

  it('debe rechazar correo inválido', () => {
    const result = loginSchema.safeParse({ email: 'no-es-correo', password: 'password123' });
    expect(result.success).toBe(false);
  });

  it('debe rechazar contraseña corta', () => {
    const result = loginSchema.safeParse({ email: 'test@cine.com', password: '123' });
    expect(result.success).toBe(false);
  });
});

describe('registerSchema', () => {
  it('debe aceptar registro válido', () => {
    const result = registerSchema.safeParse({
      email: 'test@cine.com',
      password: 'password123',
      fullName: 'Juan Pérez',
      role: 'ACCESS_OPERATOR',
    });
    expect(result.success).toBe(true);
  });

  it('debe rechazar rol inválido', () => {
    const result = registerSchema.safeParse({
      email: 'test@cine.com',
      password: 'password123',
      fullName: 'Juan Pérez',
      role: 'INVALID_ROLE',
    });
    expect(result.success).toBe(false);
  });
});

describe('ticketNumberSchema', () => {
  it('debe aceptar número de ticket válido', () => {
    const result = ticketNumberSchema.safeParse({ ticketNumber: '03-B511-30851' });
    expect(result.success).toBe(true);
  });

  it('debe rechazar número muy corto', () => {
    const result = ticketNumberSchema.safeParse({ ticketNumber: 'AB' });
    expect(result.success).toBe(false);
  });
});

describe('showtimeSchema', () => {
  it('debe aceptar función válida', () => {
    const result = showtimeSchema.safeParse({
      movieId: '550e8400-e29b-41d4-a716-446655440000',
      roomId: '660e8400-e29b-41d4-a716-446655440000',
      showDate: '2026-12-18',
      showTime: '18:10',
    });
    expect(result.success).toBe(true);
  });

  it('debe rechazar fecha inválida', () => {
    const result = showtimeSchema.safeParse({
      movieId: '550e8400-e29b-41d4-a716-446655440000',
      roomId: '660e8400-e29b-41d4-a716-446655440000',
      showDate: '18-12-2026',
      showTime: '18:10',
    });
    expect(result.success).toBe(false);
  });
});

describe('utilidades compartidas', () => {
  it('isValidEmail debe validar correos', () => {
    expect(isValidEmail('test@cine.com')).toBe(true);
    expect(isValidEmail('invalido')).toBe(false);
  });

  it('isValidPhone debe validar teléfonos', () => {
    expect(isValidPhone('999 123 456')).toBe(true);
    expect(isValidPhone('abc')).toBe(false);
  });

  it('formatSeatCode debe normalizar a mayúsculas', () => {
    expect(formatSeatCode('h08')).toBe('H08');
  });

  it('formatTicketNumber debe limpiar espacios', () => {
    expect(formatTicketNumber('  03-B511-30851  ')).toBe('03-B511-30851');
  });
});
