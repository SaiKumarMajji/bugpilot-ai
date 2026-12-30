import { randomUUID } from 'node:crypto';
import type { Request, RequestHandler } from 'express';
import { performance } from 'node:perf_hooks';
import type { Logger } from '../utils/logger.js';
import { HTTP_LIMITS } from '../config/limits.js';

type RequestContext = { requestId: string; route: string };
const contexts = new WeakMap<Request, RequestContext>();
const safeId = new RegExp('^[A-Za-z0-9_-]{1,' + HTTP_LIMITS.requestIdCharacters + '}$');
const methods = new Set(['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS', 'PUT']);

export function requestContext(logger: Logger): RequestHandler {
  return (request, response, next) => {
    const supplied = request.headers['x-request-id'];
    const requestId = typeof supplied === 'string' && safeId.test(supplied) ? supplied : randomUUID();
    contexts.set(request, { requestId, route: 'unmatched' });
    response.setHeader('X-Request-ID', requestId);
    response.setHeader('Cache-Control', 'no-store');
    const started = performance.now();
    let recorded = false;
    const completed = () => {
      if (recorded) return;
      recorded = true;
      logger.write('info', { event: 'http_request', requestId,
        method: methods.has(request.method) ? request.method : 'OTHER',
        route: contexts.get(request)?.route ?? 'unmatched',
        status: response.writableFinished ? response.statusCode : 499,
        durationMs: Math.round((performance.now() - started) * 100) / 100 });
    };
    response.once('finish', completed);
    response.once('close', completed);
    next();
  };
}
export function getRequestId(request: Request): string {
  const context = contexts.get(request);
  if (!context) throw new Error('Request context has not been initialized.');
  return context.requestId;
}
/** Use a static server-defined label, never a caller URL or resolved resource value. */
export function routeLabel(label: string): RequestHandler {
  if (!/^[A-Za-z0-9_:/{}.-]{1,128}$/.test(label)) throw new Error('Invalid route label.');
  return (request, _response, next) => {
    const context = contexts.get(request);
    if (context) context.route = label;
    next();
  };
}
