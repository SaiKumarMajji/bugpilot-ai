import cors from 'cors';
import type { RequestHandler } from 'express';
import type { HttpConfig } from '../config/env.js';
import { AppError } from '../utils/app-error.js';

export function originGuard(config: HttpConfig): RequestHandler {
  return (request, _response, next) => {
    const origin = request.headers.origin;
    if (origin !== undefined && origin !== config.clientOrigin) {
      next(new AppError('ORIGIN_FORBIDDEN'));
      return;
    }
    next();
  };
}
export function corsMiddleware(config: HttpConfig): RequestHandler {
  return cors({
    origin: config.clientOrigin, credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type', 'X-CSRF-Token', 'X-Expected-Revision',
      'Idempotency-Key', 'X-Operation-Created-At', 'X-Request-ID'],
    exposedHeaders: ['X-Request-ID', 'Location', 'Retry-After'],
  });
}
export const requestShape: RequestHandler = (request, _response, next) => {
  const type = request.headers['content-type'];
  const hasBody = request.headers['transfer-encoding'] !== undefined ||
    Number(request.headers['content-length'] ?? 0) > 0;
  if ((type !== undefined || hasBody) &&
      (typeof type !== 'string' || !/^application\/json(?:\s*;\s*charset=(?:"utf-8"|utf-8))?\s*$/i.test(type))) {
    next(new AppError('UNSUPPORTED_CONTENT'));
    return;
  }
  const seen = new Set<string>();
  const query = request.originalUrl.split('?')[1] ?? '';
  for (const [key] of new URLSearchParams(query)) {
    if (seen.has(key) || !/^[A-Za-z][A-Za-z0-9]{0,63}$/.test(key) ||
        ['__proto__', 'prototype', 'constructor'].includes(key)) {
      next(new AppError('VALIDATION_ERROR'));
      return;
    }
    seen.add(key);
  }
  next();
};
