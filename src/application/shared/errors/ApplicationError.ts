export class ApplicationError extends Error {
  readonly code: string;
  readonly context?: Record<string, unknown>;

  constructor(code: string, message: string, context?: Record<string, unknown>) {
    super(message);
    this.name = 'ApplicationError';
    this.code = code;
    this.context = context;
    Object.setPrototypeOf(this, ApplicationError.prototype);
  }
}

export class UseCaseNotImplementedError extends ApplicationError {
  constructor(useCase: string) {
    super('USE_CASE_NOT_IMPLEMENTED', `El caso de uso '${useCase}' no está implementado`);
    this.name = 'UseCaseNotImplementedError';
  }
}

export const isApplicationError = (error: unknown): error is ApplicationError => {
  return error instanceof ApplicationError;
};
