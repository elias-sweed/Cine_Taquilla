export class SeatCode {
  readonly value: string;

  constructor(value: string) {
    this.value = value;
  }

  static create(value: string | null | undefined): SeatCode {
    if (!value || typeof value !== 'string' || value.trim().length === 0) {
      throw new Error('El código de asiento no puede estar vacío');
    }
    return new SeatCode(value.trim().toUpperCase());
  }

  equals(other: SeatCode): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
