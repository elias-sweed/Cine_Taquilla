import { describe, it, expect } from 'vitest';
import {
  Branch,
  Room,
  Movie,
  Showtime,
  DomainError,
} from '@/domain';

describe('Branch', () => {
  it('debe crear una sede con valores válidos', () => {
    const branch = Branch.create({
      name: 'Sede Principal',
      code: 'TAR',
      address: 'Av. Siempre Viva 123',
    });
    expect(branch.name).toBe('Sede Principal');
    expect(branch.code).toBe('TAR');
    expect(branch.address).toBe('Av. Siempre Viva 123');
    expect(branch.isActive).toBe(true);
  });

  it('debe rechazar nombre muy corto', () => {
    expect(() =>
      Branch.create({ name: 'A', code: 'TAR' })
    ).toThrow(DomainError);
  });

  it('debe rechazar código muy corto', () => {
    expect(() =>
      Branch.create({ name: 'Sede Principal', code: 'A' })
    ).toThrow(DomainError);
  });

  it('activate y deactivate deben ser inmutables', () => {
    const branch = Branch.create({ name: 'Sede', code: 'TAR' });
    expect(branch.isActive).toBe(true);
    const inactive = branch.deactivate();
    expect(inactive.isActive).toBe(false);
    expect(branch.isActive).toBe(true); // original no cambia
    const active = inactive.activate();
    expect(active.isActive).toBe(true);
    expect(inactive.isActive).toBe(false);
  });
});

describe('Room', () => {
  it('debe crear una sala con valores válidos', () => {
    const room = Room.create({
      branchId: 'branch-1',
      number: '01',
      name: 'Sala Principal',
      capacity: 100,
    });
    expect(room.number).toBe('01');
    expect(room.capacity).toBe(100);
    expect(room.isActive).toBe(true);
  });

  it('debe rechazar capacidad cero o negativa', () => {
    expect(() =>
      Room.create({ branchId: 'branch-1', number: '01', capacity: 0 })
    ).toThrow(DomainError);
  });

  it('debe normalizar número de sala a mayúsculas', () => {
    const room = Room.create({ branchId: 'branch-1', number: 'sala 1', capacity: 50 });
    expect(room.number).toBe('SALA 1');
  });
});

describe('Movie', () => {
  it('debe crear una película con valores válidos', () => {
    const movie = Movie.create({
      title: 'AVENGERS DOOMSDAY',
      originalTitle: 'Avengers: Doomsday',
      durationMinutes: 180,
      classification: '(R)',
    });
    expect(movie.title).toBe('AVENGERS DOOMSDAY');
    expect(movie.durationMinutes).toBe(180);
    expect(movie.classification).toBe('(R)');
    expect(movie.isActive).toBe(true);
  });

  it('debe rechazar duración inválida', () => {
    expect(() =>
      Movie.create({ title: 'Test', durationMinutes: 0 })
    ).toThrow(DomainError);
  });

  it('debe permitir duración nula', () => {
    const movie = Movie.create({ title: 'Test', durationMinutes: null });
    expect(movie.durationMinutes).toBe(null);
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

  it('debe rechazar hora inválida (25:00)', () => {
    expect(() =>
      Showtime.create({
        movieId: 'movie-1',
        roomId: 'room-1',
        showDate: '2026-12-18',
        showTime: '25:00',
      })
    ).toThrow(DomainError);
  });

  it('debe aceptar función futura', () => {
    const showtime = Showtime.create({
      movieId: 'movie-1',
      roomId: 'room-1',
      showDate: '2026-12-20',
      showTime: '18:10',
    });
    expect(showtime.showDate).toBe('2026-12-20');
  });
});
