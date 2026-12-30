import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Server } from 'node:http';
import { Router } from 'express';
import mongoose from 'mongoose';
import { setImmediate as immediate } from 'node:timers/promises';
import { createApp } from '../src/app.js';
import { parseEnvironment } from '../src/config/env.js';
import { startHttpServer, ServerStartError } from '../src/server.js';
import { createLogger, type LogEvent } from '../src/utils/logger.js';
import { environment, CANARY } from './helpers/foundation.js';

test('fresh server import registers no signal handlers and opens no listener', async context => {
  const before = [process.listenerCount('SIGINT'), process.listenerCount('SIGTERM')];
  const listen = context.mock.method(Server.prototype, 'listen', () => {
    throw new Error('Unexpected import listener');
  });
  const open = context.mock.method(mongoose.Connection.prototype, 'openUri', () => { throw new Error('Unexpected database import'); });
  const connect = context.mock.method(mongoose.mongo.MongoClient.prototype, 'connect', () => { throw new Error('Unexpected client import'); });
  const fresh = new URL('../src/server.js', import.meta.url);
  fresh.search = '?foundation-import-check';
  await import(fresh.href);
  assert.equal(listen.mock.calls.length, 0);
  assert.equal(open.mock.calls.length, 0); assert.equal(connect.mock.calls.length, 0);
  assert.deepEqual([process.listenerCount('SIGINT'), process.listenerCount('SIGTERM')], before);
});

test('explicit HTTP startup is loopback-only and clean stop is idempotent', async () => {
  const events: string[] = [];
  const logger = createLogger(line => { events.push(line); });
  const config = parseEnvironment(environment());
  const running = await startHttpServer(config.http, { logger, port: 0 });
  const address = running.server.address();
  assert.ok(address && typeof address === 'object');
  assert.equal(address.address, '127.0.0.1');
  assert.equal(running.server.listening, true);
  const response = await fetch('http://127.0.0.1:' + running.port + '/api/v1/unknown');
  assert.equal(response.status, 404);
  await response.text();
  const first = running.stop();
  const duplicate = running.stop();
  assert.equal(first, duplicate);
  assert.deepEqual(await first, { forced: false });
  assert.equal(running.server.listening, false);
  assert.equal(events.filter(event => event.includes('"event":"shutdown_started"')).length, 1);
});

test('port conflicts return a safe startup error and do not interfere with the active server', async () => {
  const events: string[] = [];
  const logger = createLogger(line => { events.push(line); });
  const config = parseEnvironment(environment());
  const running = await startHttpServer(config.http, { logger, port: 0 });
  try {
    await assert.rejects(startHttpServer(config.http, { logger, port: running.port }), ServerStartError);
    assert.equal(running.server.listening, true);
    assert.ok(events.some(line => line.includes('"event":"server_start_failed"')));
    assert.ok(!events.join('').includes('EADDRINUSE'));
    assert.ok(!events.join('').includes('stack'));
  } finally { await running.stop(); }
});

test('shutdown drains an in-flight trusted request then invokes the future cleanup seam once', async () => {
  const logger = createLogger(() => {});
  const config = parseEnvironment(environment());
  const router = Router();
  let entered: (() => void) | undefined;
  const active = new Promise<void>(resolve => { entered = resolve; });
  let release: (() => void) | undefined;
  const ready = new Promise<void>(resolve => { release = resolve; });
  router.get('/synthetic-wait', async (_request, response) => {
    entered?.();
    await ready;
    response.json({ complete: true });
  });
  let cleaned = 0;
  const running = await startHttpServer(config.http, { logger, port: 0,
    app: createApp({ config: config.http, router, logger }),
    cleanup: async signal => { assert.equal(signal.aborted, false); cleaned++; } });
  try {
    const pending = fetch('http://127.0.0.1:' + running.port + '/api/v1/synthetic-wait');
    await active;
    const stopped = running.stop();
    release?.();
    const response = await pending;
    assert.equal(response.status, 200);
    await response.text();
    assert.deepEqual(await stopped, { forced: false });
    assert.equal(cleaned, 1);
  } finally { release?.(); await running.stop(); }
});

test('shutdown deadline aborts stalled cleanup instead of hanging', async () => {
  const events: string[] = [];
  const logger = createLogger(line => { events.push(line); });
  const config = parseEnvironment(environment());
  let aborted = false;
  const running = await startHttpServer(config.http, { logger, port: 0, shutdownMilliseconds: 20,
    cleanup: async signal => {
      await new Promise<void>(complete => {
        signal.addEventListener('abort', () => { aborted = true; complete(); }, { once: true });
      });
    } });
  const result = await running.stop();
  assert.equal(result.forced, true);
  assert.equal(aborted, true);
  assert.equal(running.server.listening, false);
  assert.ok(events.some(line => line.includes('"event":"shutdown_forced"')));
  await immediate();
});

test('cleanup errors are operationally recorded without raw details', async () => {
  const events: string[] = [];
  const logger = createLogger(line => { events.push(line); });
  const config = parseEnvironment(environment());
  const running = await startHttpServer(config.http, { logger, port: 0,
    cleanup: async () => { throw new Error(CANARY); } });
  await assert.rejects(running.stop(), error => error instanceof Error &&
    error.message === 'Unable to complete HTTP shutdown.');
  assert.ok(events.some(line => line.includes('"event":"shutdown_failed"')));
  assert.ok(!events.join('').includes(CANARY));
});

test('logger rebuilds allowlisted fields even when a typed event has extra sensitive properties', () => {
  const events: string[] = [];
  const logger = createLogger(line => { events.push(line); });
  const event: LogEvent & { requestBody: string } = { event: 'server_started', port: 4000, requestBody: CANARY };
  logger.write('info', event);
  assert.ok(events[0]?.includes('"port":4000'));
  assert.ok(!events.join('').includes(CANARY));
});
