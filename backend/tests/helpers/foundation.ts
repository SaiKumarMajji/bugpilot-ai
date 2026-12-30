import type { Router } from 'express';
import { z } from 'zod';
import { createApp } from '../../src/app.js';
import { parseEnvironment } from '../../src/config/env.js';
import { startHttpServer } from '../../src/server.js';
import { createLogger } from '../../src/utils/logger.js';

export const CANARY = 'SYNTHETIC_SENSITIVE_CANARY';
export function environment(): Record<string, string> {
  return {
    NODE_ENV: 'test', PORT: '4000', CLIENT_URL: 'http://localhost:5173',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/synthetic_not_connected',
    JWT_ACCESS_SECRET: 'synthetic-access-' + 'a'.repeat(40),
    JWT_REFRESH_SECRET: 'synthetic-refresh-' + 'b'.repeat(40),
    JWT_ACCESS_EXPIRY: '15m', JWT_REFRESH_EXPIRY: '7d', DEMO_MODE: 'false',
  };
}
export const errorBody = z.strictObject({
  success: z.literal(false),
  error: z.strictObject({
    code: z.string(), message: z.string(), retryable: z.boolean(),
    fields: z.array(z.strictObject({ path: z.string(), code: z.string(), message: z.string() })).optional(),
  }),
  meta: z.strictObject({ requestId: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/) }),
});
export const successBody = z.strictObject({
  success: z.literal(true), data: z.unknown(),
  meta: z.object({ requestId: z.string() }).passthrough(),
});
export async function withHttp(
  router: Router | undefined,
  check: (base: string, logs: string[]) => Promise<void>,
): Promise<void> {
  const logs: string[] = [];
  const logger = createLogger(line => { logs.push(line); });
  const config = parseEnvironment(environment());
  const app = createApp({ config: config.http, logger, router });
  const running = await startHttpServer(config.http, { app, logger, port: 0 });
  try { await check('http://127.0.0.1:' + running.port, logs); }
  finally { await running.stop(); }
}
