import { DomainError } from '../shared/errors/DomainError';

export interface MovieProps {
  id?: string;
  title: string;
  originalTitle?: string | null;
  durationMinutes?: number | null;
  classification?: string | null;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Movie {
  readonly id: string;
  readonly title: string;
  readonly originalTitle: string | null;
  readonly durationMinutes: number | null;
  readonly classification: string | null;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  private constructor(props: MovieProps) {
    this.id = props.id ?? crypto.randomUUID();
    this.title = props.title.trim();
    this.originalTitle = props.originalTitle ?? null;
    this.durationMinutes = props.durationMinutes ?? null;
    this.classification = props.classification ?? null;
    this.isActive = props.isActive ?? true;
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? new Date();
  }

  static create(props: MovieProps): Movie {
    if (!props.title || props.title.trim().length < 2) {
      throw new DomainError('INVALID_MOVIE_TITLE', 'El título de la película es requerido');
    }
    if (props.durationMinutes !== null && props.durationMinutes !== undefined && props.durationMinutes <= 0) {
      throw new DomainError('INVALID_DURATION', 'La duración debe ser mayor que cero');
    }
    return new Movie(props);
  }

  activate(): Movie {
    return new Movie({ ...this, id: this.id, isActive: true, updatedAt: new Date() });
  }

  deactivate(): Movie {
    return new Movie({ ...this, id: this.id, isActive: false, updatedAt: new Date() });
  }

  toPlainObject(): Record<string, unknown> {
    return {
      id: this.id,
      title: this.title,
      original_title: this.originalTitle,
      duration_minutes: this.durationMinutes,
      classification: this.classification,
      is_active: this.isActive,
      created_at: this.createdAt.toISOString(),
      updated_at: this.updatedAt.toISOString(),
    };
  }
}
