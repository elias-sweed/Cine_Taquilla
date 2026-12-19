export class TicketNumber {
  readonly value: string;

  constructor(value: string) {
    this.value = value;
  }

  static create(value: string | null | undefined): TicketNumber {
    if (!value || typeof value !== 'string' || value.trim().length === 0) {
      throw new Error('El número de ticket no puede estar vacío');
    }
    const trimmed = value.trim();
    if (trimmed.length < 3) {
      throw new Error('El número de ticket es demasiado corto');
    }
    return new TicketNumber(trimmed);
  }

  equals(other: TicketNumber): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
