import { DomainError } from '../shared/errors/DomainError';

export interface BranchProps {
  id?: string;
  name: string;
  code: string;
  address?: string | null;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Branch {
  readonly id: string;
  readonly name: string;
  readonly code: string;
  readonly address: string | null;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  private constructor(props: BranchProps) {
    this.id = props.id ?? crypto.randomUUID();
    this.name = props.name.trim();
    this.code = props.code.trim().toUpperCase();
    this.address = props.address ?? null;
    this.isActive = props.isActive ?? true;
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? new Date();
  }

  static create(props: BranchProps): Branch {
    if (!props.name || props.name.trim().length < 2) {
      throw new DomainError('INVALID_BRANCH_NAME', 'El nombre de la sede debe tener al menos 2 caracteres');
    }
    if (!props.code || props.code.trim().length < 2) {
      throw new DomainError('INVALID_BRANCH_CODE', 'El código de la sede debe tener al menos 2 caracteres');
    }
    return new Branch(props);
  }

  activate(): Branch {
    return new Branch({ ...this, id: this.id, isActive: true, updatedAt: new Date() });
  }

  deactivate(): Branch {
    return new Branch({ ...this, id: this.id, isActive: false, updatedAt: new Date() });
  }

  toPlainObject(): Record<string, unknown> {
    return {
      id: this.id,
      name: this.name,
      code: this.code,
      address: this.address,
      is_active: this.isActive,
      created_at: this.createdAt.toISOString(),
      updated_at: this.updatedAt.toISOString(),
    };
  }
}
