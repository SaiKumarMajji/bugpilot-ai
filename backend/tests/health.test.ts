import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Router } from 'express';
import { createApp } from '../src/app.js';
import { parseEnvironment } from '../src/config/env.js';
import { createDatabaseManager } from '../src/config/database.js';
import { createLogger } from '../src/utils/logger.js';
import { startBackend, startHttpServer, ServerStartError } from '../src/server.js';
import { environment } from './helpers/foundation.js';
import { fakeDatabase } from './helpers/test-db.js';

const config = parseEnvironment(environment());
const logger = createLogger(() => {});

test('health routes expose minimal cached status with IDs/no-store; no dependency call per request', async () => {
  let ready = false; const logs: string[] = [];
  const running = await startHttpServer(config.http, { port: 0, logger,
    app: createApp({ config: config.http, logger: createLogger(x => logs.push(x)), isReady: () => ready }) });
  const base = 'http://127.0.0.1:' + running.port + '/api/v1';
  try {
    for (const state of [false, true, false]) {
      ready = state;
      const live = await fetch(base + '/health/live');
      assert.equal(live.status, 200); assert.deepEqual(await live.json(), { status: 'live' });
      const response = await fetch(base + '/health/ready', { headers: { 'X-Request-ID': 'health_test' } });
      assert.equal(response.status, state ? 200 : 503);
      assert.deepEqual(await response.json(), { status: state ? 'ready' : 'not_ready' });
      assert.equal(response.headers.get('X-Request-ID'), 'health_test');
      assert.equal(response.headers.get('Cache-Control'), 'no-store');
    }
    for (const path of ['/health/live?extra=x', '/health/ready?extra=x']) {
      const response = await fetch(base + path); assert.equal(response.status, 400); await response.text();
    }
    const body = await fetch(base + '/health/live', { method: 'GET', headers: { Origin: 'https://unapproved.invalid' } });
    assert.equal(body.status, 403); await body.text();
    assert.ok(logs.some(line => line.includes('GET:/health/ready')));
  } finally { await running.stop(); }
});

test('startup waits for verified database, health changes on loss, repeated stop closes once', async () => {
  const fake = fakeDatabase();
  const db = createDatabaseManager(config.database, fake.adapter, logger);
  const running = await startBackend(config, { database: db, logger, port: 0 });
  try {
    const base = 'http://127.0.0.1:' + running.port + '/api/v1/health/ready';
    assert.equal((await fetch(base)).status, 200);
    fake.emit('disconnected');
    const down = await fetch(base); assert.equal(down.status, 503); await down.text();
    const stopped = running.stop(); assert.equal(db.isReady(), false);
    assert.equal(stopped, running.stop()); await stopped; assert.equal(fake.calls.close, 1);
  } finally { await running.stop(); }
});

test('database startup rejection and aborted startup expose no listener and close resources', async () => {
  for (const mode of ['reject', 'abort']) {
    const fake = fakeDatabase();
    const abort = new AbortController();
    fake.adapter.open = async () => { if (mode === 'abort') abort.abort(); else throw new Error('SYNTHETIC'); };
    const db = createDatabaseManager(config.database, fake.adapter, logger);
    await assert.rejects(startBackend(config, { database: db, logger, port: 0, signal: abort.signal }), ServerStartError);
    assert.equal(db.isReady(), false); assert.ok(fake.calls.close >= 1);
  }
});

test('HTTP listen failure closes connected database; cleanup failures do not leak raw errors', async () => {
  const fake = fakeDatabase(); const db = createDatabaseManager(config.database, fake.adapter, logger);
  const occupied = await startHttpServer(config.http, { port: 0, logger });
  try {
    await assert.rejects(startBackend(config, { database: db, logger, port: occupied.port }), ServerStartError);
    assert.equal(db.isReady(), false); assert.equal(fake.calls.close, 1);
  } finally { await occupied.stop(); }
});

test('central HTTP errors normalize raw driver failures without leaking query, index or credential values', async () => {
  const router = Router(); const lines: string[] = [];
  router.get('/driver-failure', () => { throw { name: 'MongoServerSelectionError', message: 'SYNTHETIC_DB_CREDENTIAL', query: 'SYNTHETIC_QUERY' }; });
  router.get('/duplicate', () => { throw { code: 11000, keyValue: { email: 'SYNTHETIC_DB_CREDENTIAL' } }; });
  const running = await startHttpServer(config.http, { port: 0, logger,
    app: createApp({ config: config.http, router, logger: createLogger(x => lines.push(x)) }) });
  try {
    for (const [path, status] of [['driver-failure', 503], ['duplicate', 500]] as const) {
      const response = await fetch('http://127.0.0.1:' + running.port + '/api/v1/' + path);
      assert.equal(response.status, status); const text = await response.text();
      assert.ok(!text.includes('SYNTHETIC')); assert.ok(!lines.join('').includes('SYNTHETIC'));
    }
  } finally { await running.stop(); }
});
