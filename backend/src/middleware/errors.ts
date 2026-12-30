import type { ErrorRequestHandler } from 'express';
import { normalizeError, ERROR_CATALOG } from '../utils/app-error.js';
import type { Logger } from '../utils/logger.js';
import { getRequestId } from './request-context.js';
import { databaseFailure, normalizeDatabaseError } from '../utils/database-error.js';

export function errorHandler(logger: Logger): ErrorRequestHandler {
  return (error: unknown, request, response, _next) => {
    const appError = databaseFailure(error) === 'unexpected' ? normalizeError(error) : normalizeDatabaseError(error);
    const definition = ERROR_CATALOG[appError.code];
    const requestId = getRequestId(request);
    logger.write(appError.operational ? 'warn' : 'error',
      { event: 'request_error', requestId, code: appError.code, operational: appError.operational });
    if (response.headersSent) {
      // Do not pass a sensitive raw error to Express's default logger/HTML handler.
      response.destroy();
      return;
    }
    response.status(definition.status).json({
      success: false,
      error: { code: appError.code, message: definition.message, retryable: definition.retryable,
        ...(appError.fields.length ? { fields: appError.fields.map(field => ({
          path: /^[A-Za-z0-9_.]{1,128}$/.test(field.path) ? field.path : 'request',
          code: /^[a-z_]{1,64}$/.test(field.code) ? field.code : 'invalid',
          message: 'Check this field.',
        })) } : {}) },
      meta: { requestId },
    });
  };
}
