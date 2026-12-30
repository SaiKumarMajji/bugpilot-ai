import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Express } from 'express';
import { createApp } from './app.js';
import { loadConfiguration, ConfigurationError, type HttpConfig, type AppConfig } from './config/env.js';
import { createDatabaseManager, type DatabaseManager } from './config/database.js';
import { createMongooseAdapter } from './config/mongoose-adapter.js';
import { HTTP_LIMITS } from './config/limits.js';
import { createLogger, type Logger } from './utils/logger.js';

export class ServerStartError extends Error {
  constructor() { super('Unable to start the HTTP server.'); this.name = 'ServerStartError'; }
}
type ServerOptions = {
  logger?: Logger;
  app?: Express;
  port?: number; // Port 0 is only an explicit injection for isolated tests.
  shutdownMilliseconds?: number;
  cleanup?: (signal: AbortSignal) => Promise<void>;
};

export async function startHttpServer(config: HttpConfig, options: ServerOptions = {}) {
  const logger = options.logger ?? createLogger();
  const app = options.app ?? createApp({ config, logger });
  const server = createServer(app);
  server.headersTimeout = 10_000;
  server.requestTimeout = 30_000;
  server.keepAliveTimeout = 5_000;
  await new Promise<void>((complete, reject) => {
    const failure = () => {
      logger.write('error', { event: 'server_start_failed' });
      reject(new ServerStartError());
    };
    server.once('error', failure);
    server.listen(options.port ?? config.port, '127.0.0.1', () => {
      server.off('error', failure);
      complete();
    });
  });
  server.on('error', () => { logger.write('error', { event: 'server_error' }); });
  const address = server.address();
  if (address === null || typeof address === 'string') {
    server.close();
    throw new ServerStartError();
  }
  logger.write('info', { event: 'server_started', port: address.port });
  let stopping: Promise<{ forced: boolean }> | undefined;
  function stop(): Promise<{ forced: boolean }> {
    if (stopping) return stopping;
    stopping = (async () => {
      logger.write('info', { event: 'shutdown_started' });
      const abort = new AbortController();
      let timer: ReturnType<typeof setTimeout> | undefined;
      const work = (async () => {
        await new Promise<void>((complete, reject) => {
          server.close(error => error ? reject(new Error('HTTP close failed.')) : complete());
          server.closeIdleConnections();
        });
        await options.cleanup?.(abort.signal);
        return 'closed' as const;
      })();
      try {
        const result = await Promise.race([work, new Promise<'timeout'>(complete => {
          timer = setTimeout(() => complete('timeout'), options.shutdownMilliseconds ?? HTTP_LIMITS.shutdownMilliseconds);
        })]);
        if (result === 'timeout') {
          abort.abort();
          server.closeAllConnections();
          logger.write('warn', { event: 'shutdown_forced' });
        } else {
          logger.write('info', { event: 'shutdown_completed' });
        }
        return { forced: result === 'timeout' };
      } catch {
        abort.abort();
        server.closeAllConnections();
        logger.write('error', { event: 'shutdown_failed' });
        throw new Error('Unable to complete HTTP shutdown.');
      } finally { if (timer) clearTimeout(timer); }
    })();
    return stopping;
  }
  return { server, port: address.port, stop };
}

export async function startBackend(config: AppConfig, options: {
  database?: DatabaseManager; logger?: Logger; port?: number; signal?: AbortSignal;
  shutdownMilliseconds?: number;
} = {}) {
  const logger = options.logger ?? createLogger();
  const database = options.database ?? createDatabaseManager(config.database, createMongooseAdapter(), logger);
  const cancelStartup = () => { database.beginShutdown(); void database.close().catch(() => {}); };
  options.signal?.addEventListener('abort', cancelStartup, { once: true });
  let running: Awaited<ReturnType<typeof startHttpServer>> | undefined;
  try {
    if (options.signal?.aborted) throw new ServerStartError();
    await database.connect();
    if (options.signal?.aborted) throw new ServerStartError();
    const app = createApp({ config: config.http, logger, isReady: database.isReady });
    running = await startHttpServer(config.http, { app, logger, port: options.port,
      shutdownMilliseconds: options.shutdownMilliseconds, cleanup: () => database.close() });
    if (options.signal?.aborted) throw new ServerStartError();
    const http = running;
    let stopped: Promise<{ forced: boolean }> | undefined;
    return { ...http, database, stop() {
      if (!stopped) {
        database.beginShutdown();
        stopped = http.stop().finally(() => database.close());
      }
      return stopped;
    } };
  } catch {
    database.beginShutdown();
    try { await running?.stop(); } catch { /* Safe HTTP error already recorded. */ }
    try { await database.close(); } catch { /* Safe DB error already recorded. */ }
    throw new ServerStartError();
  } finally { options.signal?.removeEventListener('abort', cancelStartup); }
}

export async function main(args: readonly string[] = process.argv.slice(2)): Promise<void> {
  const logger = createLogger();
  const abort = new AbortController();
  let running: Awaited<ReturnType<typeof startBackend>> | undefined;
  let stopping = false;
  const shutdown = () => {
    if (stopping) return;
    stopping = true; abort.abort();
    if (running) void running.stop().then(
      result => { process.exit(result.forced ? 1 : 0); }, () => { process.exit(1); });
  };
  try {
    if (args.length !== 0 && (args.length !== 2 || args[0] !== '--env-file' || !args[1])) {
      throw new ConfigurationError(['arguments']);
    }
    const config = loadConfiguration({ envFilePath: args[1] });
    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
    running = await startBackend(config, { logger, signal: abort.signal });
  } catch (error: unknown) {
    if (error instanceof ConfigurationError) {
      logger.write('error', { event: 'configuration_invalid', fields: error.fields });
    } else {
      logger.write('error', { event: 'server_start_failed' });
    }
    process.exitCode = 1;
    process.off('SIGINT', shutdown); process.off('SIGTERM', shutdown);
  }
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(resolve(entry)).href) {
  void main();
}
