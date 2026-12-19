import { DomainError } from '../shared/errors/DomainError';

export interface ShowtimeProps {
  id?: string;
  movieId: string;
  roomId: string;
  showDate: string;
  showTime: string;
  endTime?: string | null;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Showtime {
  readonly id: string;
  readonly movieId: string;
  readonly roomId: string;
  readonly showDate: string;
  readonly showTime: string;
  readonly endTime: string | null;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  private constructor(props: ShowtimeProps) {
    this.id = props.id ?? crypto.randomUUID();
    this.movieId = props.movieId;
    this.roomId = props.roomId;
    this.showDate = props.showDate;
    this.showTime = props.showTime;
    this.endTime = props.endTime ?? null;
    this.isActive = props.isActive ?? true;
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? new Date();
  }

  static create(props: ShowtimeProps): Showtime {
    Showtime.validateDate(props.showDate);
    Showtime.validateTime(props.showTime);
    return new Showtime(props);
  }

  private static validateDate(dateStr: string): void {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dateStr)) {
      throw new DomainError('INVALID_DATE_FORMAT', 'La fecha debe tener formato YYYY-MM-DD');
    }
    const date = new Date(dateStr + 'T00:00:00');
    if (isNaN(date.getTime())) {
      throw new DomainError('INVALID_DATE', 'La fecha no es válida');
    }
  }

  private static validateTime(timeStr: string): void {
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!timeRegex.test(timeStr)) {
      throw new DomainError('INVALID_TIME_FORMAT', 'La hora debe tener formato HH:MM');
    }
    const parts = timeStr.split(':');
    const hours = Number(parts[0]);
    const minutes = Number(parts[1]);
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
      throw new DomainError('INVALID_TIME', 'La hora no es válida');
    }
  }

  toPlainObject(): Record<string, unknown> {
    return {
      id: this.id,
      movie_id: this.movieId,
      room_id: this.roomId,
      show_date: this.showDate,
      show_time: this.showTime,
      end_time: this.endTime,
      is_active: this.isActive,
      created_at: this.createdAt.toISOString(),
      updated_at: this.updatedAt.toISOString(),
    };
  }
}
