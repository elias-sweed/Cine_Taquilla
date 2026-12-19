import type { Ticket } from '../../entities/Ticket';
import type { TicketSeat } from '../../entities/TicketSeat';
import { DomainError } from '../../shared/errors/DomainError';

export interface TicketRepository {
  findById(id: string): Promise<Ticket | null>;
  findByNumber(ticketNumber: string): Promise<Ticket | null>;
  findByExternalCode(externalCode: string): Promise<Ticket | null>;
  findByShowtime(showtimeId: string): Promise<Ticket[]>;
  findByShowtimeAndStatus(
    showtimeId: string,
    status: string
  ): Promise<Ticket[]>;
  save(ticket: Ticket): Promise<Ticket>;
  saveMany(tickets: Ticket[]): Promise<Ticket[]>;
  existsByNumber(ticketNumber: string): Promise<boolean>;
  existsByExternalCode(externalCode: string): Promise<boolean>;
}

export interface TicketSeatRepository {
  findByShowtimeAndSeat(
    showtimeId: string,
    seatCode: string
  ): Promise<TicketSeat | null>;
  save(seat: TicketSeat): Promise<TicketSeat>;
  saveMany(seats: TicketSeat[]): Promise<TicketSeat[]>;
  findCheckedInByShowtime(showtimeId: string): Promise<TicketSeat[]>;
}
