import express, { type Router } from 'express';
import helmet from 'helmet';
import type { HttpConfig } from './config/env.js';
import { HTTP_LIMITS } from './config/limits.js';
import { requestContext } from './middleware/request-context.js';
import { originGuard, corsMiddleware, requestShape } from './middleware/security.js';
import { assertSafeJson } from './middleware/json-structure.js';
import { errorHandler } from './middleware/errors.js';
import { AppError } from './utils/app-error.js';
import { createLogger, type Logger } from './utils/logger.js';
import { createApiRouter } from './routes/index.js';

export function createApp(options: { config: HttpConfig; logger?: Logger; router?: Router; isReady?: () => boolean }) {
  const logger = options.logger ?? createLogger();
  const app = express();
  app.set('env', options.config.mode);
  app.disable('x-powered-by');
  app.set('trust proxy', false);
  app.set('query parser', 'simple');
  app.use(requestContext(logger));
  app.use(helmet());
  app.use(originGuard(options.config));
  app.use(corsMiddleware(options.config));
  app.use(requestShape);
  app.use(express.json({
    limit: HTTP_LIMITS.jsonBytes, strict: true, inflate: false,
    verify(_request, _response, buffer) { assertSafeJson(buffer); },
  }));
  app.use('/api/v1', options.router ?? createApiRouter(options.isReady));
  app.use((_request, _response, next) => { next(new AppError('RESOURCE_UNAVAILABLE')); });
  app.use(errorHandler(logger));
  return app;
}
