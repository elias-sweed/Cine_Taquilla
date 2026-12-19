import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Correo inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

export const registerSchema = z.object({
  email: z.string().email('Correo inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  fullName: z.string().min(2, 'El nombre completo es requerido'),
  role: z.enum(['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR', 'ACCESS_OPERATOR']),
});

export const ticketNumberSchema = z.object({
  ticketNumber: z.string().min(3, 'Número de ticket inválido'),
});

export const showtimeSchema = z.object({
  movieId: z.string().uuid('Película inválida'),
  roomId: z.string().uuid('Sala inválida'),
  showDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida'),
  showTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Hora inválida'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type TicketNumberInput = z.infer<typeof ticketNumberSchema>;
export type ShowtimeInput = z.infer<typeof showtimeSchema>;
