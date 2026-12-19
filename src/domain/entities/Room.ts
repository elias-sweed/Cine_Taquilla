import { DomainError } from '../shared/errors/DomainError';

export interface RoomProps {
  id?: string;
  branchId: string;
  number: string;
  name?: string | null;
  capacity: number;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Room {
  readonly id: string;
  readonly branchId: string;
  readonly number: string;
  readonly name: string | null;
  readonly capacity: number;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  private constructor(props: RoomProps) {
    this.id = props.id ?? crypto.randomUUID();
    this.branchId = props.branchId;
    this.number = props.number.trim().toUpperCase();
    this.name = props.name ?? null;
    this.capacity = props.capacity;
    this.isActive = props.isActive ?? true;
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? new Date();
  }

  static create(props: RoomProps): Room {
    if (!props.number || props.number.trim().length < 1) {
      throw new DomainError('INVALID_ROOM_NUMBER', 'El número de sala es requerido');
    }
    if (!props.capacity || props.capacity <= 0) {
      throw new DomainError('INVALID_CAPACITY', 'La capacidad debe ser mayor que cero');
    }
    return new Room(props);
  }

  activate(): Room {
    return new Room({ ...this, id: this.id, isActive: true, updatedAt: new Date() });
  }

  deactivate(): Room {
    return new Room({ ...this, id: this.id, isActive: false, updatedAt: new Date() });
  }

  toPlainObject(): Record<string, unknown> {
    return {
      id: this.id,
      branch_id: this.branchId,
      number: this.number,
      name: this.name,
      capacity: this.capacity,
      is_active: this.isActive,
      created_at: this.createdAt.toISOString(),
      updated_at: this.updatedAt.toISOString(),
    };
  }
}
