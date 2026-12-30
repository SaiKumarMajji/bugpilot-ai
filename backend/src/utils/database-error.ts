import { AppError } from './app-error.js';

export type DatabaseFailure = 'unavailable' | 'duplicate' | 'validation' | 'conflict' | 'transactions' | 'unexpected';
export function databaseFailure(error: unknown): DatabaseFailure {
  try {
    if (typeof error !== 'object' || error === null) return 'unexpected';
    const name = 'name' in error ? error.name : undefined;
    const code = 'code' in error ? error.code : undefined;
    if ('hasErrorLabel' in error && typeof error.hasErrorLabel === 'function' &&
        (error.hasErrorLabel('TransientTransactionError') || error.hasErrorLabel('UnknownTransactionCommitResult'))) return 'unavailable';
    if (code === 11000) return 'duplicate';
    if (code === 121 || name === 'ValidationError' || name === 'CastError') return 'validation';
    if (name === 'VersionError' || code === 112) return 'conflict';
    if (code === 20 || code === 303) return 'transactions';
    if (code === 18 || code === 50 || code === 64 || code === 251 ||
        (typeof name === 'string' && ['MongoNetworkError', 'MongoNetworkTimeoutError',
          'MongoServerSelectionError', 'MongooseServerSelectionError', 'MongoOperationTimeoutError',
          'MongoTopologyClosedError', 'MongoNotConnectedError'].includes(name))) return 'unavailable';
    return 'unexpected';
  } catch { return 'unexpected'; }
}
/** Schema/cast failures are internal unless an owning boundary explicitly establishes client fault. */
export function normalizeDatabaseError(error: unknown, duplicate?: 'RESOURCE_CONFLICT'): AppError {
  if (error instanceof AppError) return error;
  switch (databaseFailure(error)) {
    case 'transactions': return new AppError('TRANSACTIONS_REQUIRED');
    case 'unavailable': return new AppError('SERVICE_UNAVAILABLE');
    case 'conflict': return new AppError('STATE_CONFLICT');
    case 'duplicate': return new AppError(duplicate ?? 'INTERNAL_ERROR');
    default: return new AppError('INTERNAL_ERROR');
  }
}
