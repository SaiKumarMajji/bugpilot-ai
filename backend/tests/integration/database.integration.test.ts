import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, realpath, rm } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { MongoMemoryReplSet, MongoMemoryServer } from 'mongodb-memory-server-core';
import { DryMongoBinary } from 'mongodb-memory-server-core/lib/util/DryMongoBinary.js';
import type { ClientSession } from 'mongoose';
import { createDatabaseManager } from '../../src/config/database.js';
import { createMongooseAdapter } from '../../src/config/mongoose-adapter.js';
import { createLogger } from '../../src/utils/logger.js';
import { AppError } from '../../src/utils/app-error.js';
import { DATABASE_POLICY } from '../../src/config/database-policy.js';
import { bounded } from '../../src/utils/transaction.js';
import { startBackend } from '../../src/server.js';
import { parseEnvironment } from '../../src/config/env.js';
import { environment } from '../helpers/foundation.js';

/** Explicit isolated harness only. No environment loader or application MONGODB_URI. */
test('isolated real replica-set commit/rollback/unique constraint/session cleanup and standalone rejection', { timeout: 120_000 }, async () => {
  const cache = resolve('.mongodb-binaries');
  const path = await DryMongoBinary.locateBinary({ version: '8.3.16', platform: 'win32', arch: 'x64', downloadDir: cache });
  if (!path || !(await realpath(path)).startsWith((await realpath(cache)) + sep)) {
    throw new Error('Integration blocked: approved binary missing from the workspace cache. No automatic download.');
  }
  const root = resolve('.mongodb-test-data');
  await mkdir(root, { recursive: true });
  const folder = await mkdtemp(resolve(root, 'be002-'));
  const owned = await realpath(folder);
  const allowedRoot = await realpath(root);
  if (!owned.startsWith(allowedRoot + sep) || !owned.split(sep).at(-1)?.startsWith('be002-')) {
    throw new Error('Unsafe test data directory.');
  }
  const replicaPath = resolve(owned, 'replica');
  const standalonePath = resolve(owned, 'standalone');
  await mkdir(replicaPath); await mkdir(standalonePath);
  const binary = { version: '8.3.16', systemBinary: path, platform: 'win32', arch: 'x64' };
  const replica = new MongoMemoryReplSet({ binary,
    instanceOpts: [{ dbPath: replicaPath, launchTimeout: 30_000 }],
    replSet: { count: 1, name: 'bugpilot_be002_test', ip: '127.0.0.1', storageEngine: 'wiredTiger',
      spawn: { windowsHide: true } } });
  const standalone = new MongoMemoryServer({ binary,
    instance: { dbPath: standalonePath, ip: '127.0.0.1', storageEngine: 'wiredTiger', launchTimeout: 30_000 },
    spawn: { windowsHide: true } });
  const lines: string[] = [];
  const logger = createLogger(line => lines.push(line));
  let db: ReturnType<typeof createDatabaseManager> | undefined;
  let unsupported: ReturnType<typeof createDatabaseManager> | undefined;
  let running: Awaited<ReturnType<typeof startBackend>> | undefined;
  try {
    try { await replica.start(); }
    catch { throw new Error('Integration blocked: isolated replica process could not start.'); }
    const uri = replica.getUri('be002_synthetic');
    // This URI is generated solely by our owned ephemeral fixture; never printed.
    const adapter = createMongooseAdapter();
    db = createDatabaseManager({ uri }, adapter, logger);
    await db.connect(); assert.equal(db.isReady(), true);
    assert.equal(db.status().capability, 'read_verified');
    running = await startBackend(parseEnvironment({ ...environment(), MONGODB_URI: uri }), { database: db, logger, port: 0 });
    const health = 'http://127.0.0.1:' + running.port + '/api/v1/health/ready';
    const ready = await fetch(health); assert.equal(ready.status, 200); await ready.text();
    assert.ok(adapter.connection.db);
    const collection = await adapter.connection.db.createCollection('be002_atomicity');
    await collection.createIndex({ fixtureKey: 1 }, { unique: true, name: 'be002_fixture_unique' });
    let session: ClientSession | undefined;
    await db.transaction(async tx => {
      session = tx.session;
      tx.signal.throwIfAborted();
      await collection.insertOne({ fixtureKey: 'commit_a', value: 1 }, { session: tx.session });
      tx.signal.throwIfAborted();
      await collection.insertOne({ fixtureKey: 'commit_b', value: 2 }, { session: tx.session });
    });
    assert.equal(session?.hasEnded, true);
    assert.equal(await collection.countDocuments({ fixtureKey: { $in: ['commit_a', 'commit_b'] } }), 2);
    await assert.rejects(db.transaction(async tx => {
      session = tx.session;
      tx.signal.throwIfAborted();
      await collection.insertOne({ fixtureKey: 'abort_a' }, { session: tx.session });
      tx.signal.throwIfAborted();
      await collection.insertOne({ fixtureKey: 'abort_b' }, { session: tx.session });
      throw new AppError('STATE_CONFLICT');
    }), error => error instanceof AppError && error.code === 'STATE_CONFLICT');
    assert.equal(session?.hasEnded, true);
    assert.equal(await collection.countDocuments({ fixtureKey: { $in: ['abort_a', 'abort_b'] } }), 0);
    await assert.rejects(db.transaction(async tx => {
      tx.signal.throwIfAborted();
      await collection.insertOne({ fixtureKey: 'commit_a' }, { session: tx.session });
    }), error => error instanceof AppError && error.code === 'INTERNAL_ERROR');
    assert.equal(await collection.countDocuments({}), 2);
    const disconnected = new Promise<void>(resolve => {
      const off = adapter.onState(event => { if (event === 'disconnected') { off(); resolve(); } });
    });
    await replica.stop({ doCleanup: false });
    await bounded(disconnected, 20_000);
    assert.equal(db.isReady(), false);
    const down = await fetch(health); assert.equal(down.status, 503); await down.text();
    await running.stop(); assert.equal(db.isReady(), false);
    assert.equal(db.status().state, 'disconnected');
    await standalone.start();
    unsupported = createDatabaseManager({ uri: standalone.getUri('be002_synthetic') }, createMongooseAdapter(), logger);
    await assert.rejects(unsupported.connect(), error => error instanceof AppError && error.code === 'TRANSACTIONS_REQUIRED');
    assert.equal(unsupported.isReady(), false);
    const joined = lines.join('');
    for (const forbidden of ['mongodb://', 'mongodb+srv://', 'fixtureKey', 'commit_a', 'be002_atomicity', 'stack']) {
      assert.ok(!joined.includes(forbidden));
    }
    assert.equal(DATABASE_POLICY.maxPoolSize, 10);
  } finally {
    await running?.stop(); await unsupported?.close(); await db?.close();
    // No database/collection drops. Only stop our objects; then remove verified owned files.
    await standalone.stop({ doCleanup: false }); await replica.stop({ doCleanup: false });
    const current = await realpath(owned);
    if (current !== owned || !current.startsWith(allowedRoot + sep)) throw new Error('Unsafe cleanup target.');
    await rm(current, { recursive: true, force: true });
  }
});
