import { SeatCode } from '../shared/value-objects/SeatCode';
import { DomainError } from '../shared/errors/DomainError';

export interface TicketSeatProps {
  id?: string;
  ticketId: string;
  seatCode: string;
  showtimeId: string;
  isCheckedIn?: boolean;
  checkedInAt?: Date | null;
  checkedInBy?: string | null;
}

export class TicketSeat {
  readonly id: string;
  readonly ticketId: string;
  readonly seatCode: SeatCode;
  readonly showtimeId: string;
  readonly isCheckedIn: boolean;
  readonly checkedInAt: Date | null;
  readonly checkedInBy: string | null;

  constructor(props: TicketSeatProps) {
    this.id = props.id ?? crypto.randomUUID();
    this.ticketId = props.ticketId;
    this.seatCode = new SeatCode(props.seatCode);
    this.showtimeId = props.showtimeId;
    this.isCheckedIn = props.isCheckedIn ?? false;
    this.checkedInAt = props.checkedInAt ?? null;
    this.checkedInBy = props.checkedInBy ?? null;
  }

  static create(props: TicketSeatProps): TicketSeat {
    return new TicketSeat(props);
  }

  markAsCheckedIn(checkedInBy: string): TicketSeat {
    if (this.isCheckedIn) {
      throw new DomainError('SEAT_ALREADY_CHECKED_IN', 'El asiento ya está marcado como ingresado');
    }
    return new TicketSeat({
      id: this.id,
      ticketId: this.ticketId,
      seatCode: this.seatCode.value,
      showtimeId: this.showtimeId,
      isCheckedIn: true,
      checkedInAt: new Date(),
      checkedInBy,
    });
  }

  toPlainObject(): Record<string, unknown> {
    return {
      id: this.id,
      ticketId: this.ticketId,
      seatCode: this.seatCode.toString(),
      showtimeId: this.showtimeId,
      isCheckedIn: this.isCheckedIn,
      checkedInAt: this.checkedInAt?.toISOString() ?? null,
      checkedInBy: this.checkedInBy,
    };
  }
}
