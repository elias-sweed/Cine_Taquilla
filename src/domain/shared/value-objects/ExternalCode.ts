export class ExternalCode {
  readonly value: string | null;

  private constructor(value: string | null) {
    this.value = value;
  }

  static create(value: string | null): ExternalCode {
    if (value === null || value === undefined) {
      return new ExternalCode(null);
    }
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      return new ExternalCode(null);
    }
    return new ExternalCode(trimmed);
  }

  equals(other: ExternalCode): boolean {
    if (this.value === null && other.value === null) return true;
    if (this.value === null || other.value === null) return false;
    return this.value === other.value;
  }

  isPresent(): boolean {
    return this.value !== null;
  }

  toString(): string | null {
    return this.value;
  }
}
