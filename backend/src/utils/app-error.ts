import { z } from 'zod';
import { HTTP_LIMITS } from '../config/limits.js';

export const ERROR_CATALOG = Object.freeze({
  VALIDATION_ERROR: { status: 400, message: 'Check the highlighted fields.', retryable: false },
  ORIGIN_FORBIDDEN: { status: 403, message: 'This request origin is not allowed.', retryable: false },
  RESOURCE_UNAVAILABLE: { status: 404, message: 'This resource is unavailable.', retryable: false },
  INPUT_TOO_LARGE: { status: 413, message: 'Reduce the supplied content.', retryable: false },
  UNSUPPORTED_CONTENT: { status: 415, message: 'This content type is not supported.', retryable: false },
  INTERNAL_ERROR: { status: 500, message: 'The action could not be completed.', retryable: false },
  SERVICE_UNAVAILABLE: { status: 503, message: 'The service cannot complete this action right now.', retryable: true },
  TRANSACTIONS_REQUIRED: { status: 503, message: 'This operation is unavailable on the current database configuration.', retryable: false },
  RESOURCE_CONFLICT: { status: 409, message: 'This resource conflicts with the current request.', retryable: false },
  STATE_CONFLICT: { status: 409, message: 'This action is unavailable in the current state.', retryable: false },
});
export type ErrorCode = keyof typeof ERROR_CATALOG;
export type FieldIssue = Readonly<{ path: string; code: string; message: string }>;

export class AppError extends Error {
  readonly operational: boolean;
  readonly fields: readonly FieldIssue[];
  constructor(readonly code: ErrorCode, fields: readonly FieldIssue[] = []) {
    super(ERROR_CATALOG[code].message);
    this.name = 'AppError';
    this.operational = code !== 'INTERNAL_ERROR';
    this.fields = Object.freeze(fields.slice(0, HTTP_LIMITS.fieldIssues));
  }
}

export function validationIssues(error: z.ZodError): FieldIssue[] {
  return error.issues.slice(0, HTTP_LIMITS.fieldIssues).map(issue => ({
    path: issue.path.map(part => typeof part === 'number' ? String(part)
      : typeof part === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(part) ? part : 'field')
      .join('.').slice(0, 128) || 'request',
    code: issue.code,
    message: 'Check this field.',
  }));
}

function parserErrorType(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'type' in error && typeof error.type === 'string') {
    return error.type;
  }
  return undefined;
}

export function normalizeError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof z.ZodError) return new AppError('VALIDATION_ERROR', validationIssues(error));
  switch (parserErrorType(error)) {
    case 'entity.too.large': return new AppError('INPUT_TOO_LARGE');
    case 'encoding.unsupported':
    case 'charset.unsupported': return new AppError('UNSUPPORTED_CONTENT');
    case 'entity.parse.failed':
    case 'request.aborted':
    case 'request.size.invalid': return new AppError('VALIDATION_ERROR');
    default: return new AppError('INTERNAL_ERROR');
  }
}
