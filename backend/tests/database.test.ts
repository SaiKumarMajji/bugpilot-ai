import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as immediate } from 'node:timers/promises';
import { createDatabaseManager, supportedTopology } from '../src/config/database.js';
import { parseEnvironment } from '../src/config/env.js';
import { createLogger } from '../src/utils/logger.js';
import { normalizeDatabaseError } from '../src/utils/database-error.js';
import { parseObjectId } from '../src/utils/database-id.js';
import { runTransaction } from '../src/utils/transaction.js';
import { AppError } from '../src/utils/app-error.js';
import { fakeDatabase } from './helpers/test-db.js';
import { createMongooseAdapter } from '../src/config/mongoose-adapter.js';
import { environment, CANARY } from './helpers/foundation.js';

const logger = createLogger(() => {});
const config = parseEnvironment(environment());
const isCode = (code: string) => (error: unknown) => error instanceof AppError && error.code === code;

test('database connects once for concurrent callers, verifies capability, and closes idempotently', async () => {
  const fake = fakeDatabase();
  const db = createDatabaseManager(config.database, fake.adapter, logger);
  assert.equal(db.isReady(), false);
  const one = db.connect();
  assert.equal(db.status().state, 'connecting');
  assert.equal(db.isReady(), false);
  assert.equal(one, db.connect());
  await one;
  assert.equal(fake.calls.open, 1); assert.equal(fake.calls.read, 1);
  assert.equal(db.isReady(), true);
  assert.equal(db.close(), db.close());
  await db.close();
  assert.equal(fake.calls.close, 1); assert.equal(db.isReady(), false);
  await assert.rejects(db.connect(), isCode('SERVICE_UNAVAILABLE'));
});

test('failed startup is safe, cleaned and retryable; invalid direct configuration never opens', async () => {
  const fake = fakeDatabase();
  const lines: string[] = [];
  const open = fake.adapter.open;
  fake.adapter.open = async () => { throw new Error(CANARY); };
  const db = createDatabaseManager(config.database, fake.adapter, createLogger(x => lines.push(x)));
  await assert.rejects(db.connect(), error => error instanceof Error && !error.message.includes(CANARY));
  assert.equal(db.status().state, 'failed'); assert.equal(fake.calls.close, 1);
  fake.adapter.open = open; await db.connect(); assert.equal(db.isReady(), true);
  await db.close(); assert.ok(!lines.join('').includes(CANARY));
  const invalid = createDatabaseManager({ uri: '' }, fake.adapter, logger);
  await assert.rejects(invalid.connect()); await invalid.close();
});

test('startup timeout and shutdown during open cannot later become ready', async () => {
  for (const shutdown of [false, true]) {
    const fake = fakeDatabase(); let release: (() => void) | undefined;
    fake.adapter.open = () => new Promise<void>(resolve => { release = resolve; });
    const db = createDatabaseManager(config.database, fake.adapter, logger, { startupMilliseconds: 10 });
    const opening = db.connect();
    const rejected = assert.rejects(opening);
    if (shutdown) await db.close();
    await rejected;
    if (!shutdown) await assert.rejects(db.connect(), isCode('SERVICE_UNAVAILABLE'));
    release?.(); await immediate();
    assert.equal(db.isReady(), false); assert.equal(fake.calls.read, 0);
    await db.close();
  }
});

test('disconnect during a pending capability check cannot publish stale readiness', async () => {
  const fake = fakeDatabase();
  let finish: (() => void) | undefined;
  fake.adapter.verifyReadTransaction = () => new Promise<void>(resolve => { finish = resolve; });
  const db = createDatabaseManager(config.database, fake.adapter, logger);
  const pending = db.connect(); const rejected = assert.rejects(pending, isCode('SERVICE_UNAVAILABLE'));
  await immediate(); fake.emit('disconnected'); finish?.(); await rejected;
  assert.equal(db.isReady(), false); assert.equal(db.status().capability, 'unverified');
  await db.close();
});

test('close failures are bounded safe failures and never advertise readiness', async () => {
  const fake = fakeDatabase(); const lines: string[] = [];
  const db = createDatabaseManager(config.database, fake.adapter, createLogger(x => lines.push(x)));
  await db.connect(); fake.adapter.close = async () => { throw new Error(CANARY); };
  await assert.rejects(db.close(), isCode('SERVICE_UNAVAILABLE'));
  assert.equal(db.status().state, 'failed'); assert.equal(db.isReady(), false);
  assert.ok(!lines.join('').includes(CANARY));
});

test('adapter retains a redacting error sink after observer teardown without opening a connection', async () => {
  const adapter = createMongooseAdapter();
  const off = adapter.onState(() => {}); off();
  assert.doesNotThrow(() => adapter.connection.emit('error', new Error(CANARY)));
  assert.equal(adapter.connection.readyState, 0);
  await adapter.close();
});

test('topology requires sessions and supported replica/sharded wire versions; names alone are insufficient', () => {
  const session = { logicalSessionTimeoutMinutes: 30 };
  for (const hello of [null, {}, { setName: 'x' }, { ...session, maxWireVersion: 25 },
    { ...session, setName: 'x', maxWireVersion: 6 }, { ...session, msg: 'isdbgrid', maxWireVersion: 7 }]) {
    assert.equal(supportedTopology(hello), false);
  }
  assert.equal(supportedTopology({ ...session, setName: 'x', maxWireVersion: 7 }), true);
  assert.equal(supportedTopology({ ...session, msg: 'isdbgrid', maxWireVersion: 8 }), true);
});

test('standalone, hello failure and failed read transaction block startup without fallback', async () => {
  for (const mode of ['standalone', 'hello', 'probe']) {
    const fake = fakeDatabase();
    if (mode === 'standalone') fake.adapter.hello = async () => ({ maxWireVersion: 25 });
    if (mode === 'hello') fake.adapter.hello = async () => { throw new Error(CANARY); };
    if (mode === 'probe') fake.adapter.verifyReadTransaction = async () => { throw new Error(CANARY); };
    const db = createDatabaseManager(config.database, fake.adapter, logger);
    await assert.rejects(db.connect(), isCode(mode === 'standalone' ? 'TRANSACTIONS_REQUIRED' : 'SERVICE_UNAVAILABLE'));
    assert.equal(db.isReady(), false); assert.equal(fake.calls.close, 1);
    await assert.rejects(db.transaction(async () => 1)); assert.equal(fake.calls.sessions, 0);
    await db.close();
  }
});

test('disconnect invalidates capability; driver reconnect rechecks; stale cached status expires', async () => {
  let now = 100;
  const fake = fakeDatabase();
  const db = createDatabaseManager(config.database, fake.adapter, logger, { now: () => now });
  await db.connect(); fake.emit('disconnected');
  assert.equal(db.isReady(), false); assert.equal(db.status().capability, 'unverified');
  fake.emit('connected'); await immediate();
  assert.equal(db.isReady(), true); assert.equal(fake.calls.open, 1); assert.equal(fake.calls.read, 2);
  now += 15_001; assert.equal(db.isReady(), false);
  db.beginShutdown(); assert.equal(db.isReady(), false); await db.close();
});

test('database normalization does not echo values; duplicate mapping requires domain context', () => {
  for (const [raw, expected] of [
    [{ code: 11000, keyValue: { email: CANARY } }, 'INTERNAL_ERROR'],
    [{ name: 'CastError', value: CANARY }, 'INTERNAL_ERROR'],
    [{ name: 'ValidationError', message: CANARY }, 'INTERNAL_ERROR'],
    [{ name: 'MongoServerSelectionError', message: CANARY }, 'SERVICE_UNAVAILABLE'],
    [{ code: 20, message: CANARY }, 'TRANSACTIONS_REQUIRED'],
    [{ name: 'VersionError' }, 'STATE_CONFLICT'], [new Error(CANARY), 'INTERNAL_ERROR'],
  ] as const) {
    const safe = normalizeDatabaseError(raw); assert.equal(safe.code, expected);
    assert.ok(!JSON.stringify(safe).includes(CANARY)); assert.ok(!safe.message.includes(CANARY));
  }
  assert.equal(normalizeDatabaseError({ code: 11000 }, 'RESOURCE_CONFLICT').code, 'RESOURCE_CONFLICT');
});

test('identifiers are canonical lowercase 24-hex; object filters and implicit casts are rejected', () => {
  const id = '0123456789abcdef01234567'; assert.equal(parseObjectId(id).toHexString(), id);
  for (const value of [undefined, null, '', 123, {}, { $ne: null }, id.toUpperCase(), 'abcdefghijkl', id + '0']) {
    assert.throws(() => parseObjectId(value), isCode('VALIDATION_ERROR'));
  }
});

test('transaction core uses one session, commits once, and cleans after successful callback', async context => {
  const fake = fakeDatabase(); const session = await fake.adapter.startSession();
  let inTransaction = false;
  context.mock.method(session, 'startTransaction', (options?: Parameters<typeof session.startTransaction>[0]) => {
    assert.deepEqual(options?.readConcern, { level: 'snapshot' }); assert.equal(options?.writeConcern?.w, 'majority');
    inTransaction = true;
  });
  context.mock.method(session, 'inTransaction', () => inTransaction);
  const commit = context.mock.method(session, 'commitTransaction', async () => { inTransaction = false; });
  const end = context.mock.method(session, 'endSession', async () => {});
  const result = await runTransaction(async () => session, async tx => {
    assert.equal(tx.session, session); assert.equal(tx.signal.aborted, false); return 7;
  });
  assert.equal(result, 7); assert.equal(commit.mock.calls.length, 1); assert.equal(end.mock.calls.length, 1);
});

test('callback, transient and unknown commit failures never replay callback; abort and end are attempted', async context => {
  for (const mode of ['callback', 'transient', 'unknown']) {
    const fake = fakeDatabase(); const session = await fake.adapter.startSession(); let active = false; let runs = 0;
    context.mock.method(session, 'startTransaction', () => { active = true; });
    context.mock.method(session, 'inTransaction', () => active);
    const abort = context.mock.method(session, 'abortTransaction', async () => { active = false; });
    const failure = mode === 'callback' ? new AppError('STATE_CONFLICT') : {
      hasErrorLabel: (label: string) => label === (mode === 'transient' ? 'TransientTransactionError' : 'UnknownTransactionCommitResult'),
      message: CANARY,
    };
    const commit = context.mock.method(session, 'commitTransaction', async () => { throw failure; });
    const end = context.mock.method(session, 'endSession', async () => {});
    await assert.rejects(runTransaction(async () => session, async () => {
      runs++; if (mode !== 'unknown') throw failure; return 1;
    }), isCode(mode === 'callback' ? 'STATE_CONFLICT' : 'SERVICE_UNAVAILABLE'));
    assert.equal(runs, 1); assert.equal(commit.mock.calls.length, mode === 'unknown' ? 1 : 0);
    assert.equal(abort.mock.calls.length, 1); assert.equal(end.mock.calls.length, 1);
  }
});

test('nested transactions rejected; timeout aborts cooperative callback; cleanup failure is safe diagnostic', async context => {
  const fake = fakeDatabase(); const session = await fake.adapter.startSession();
  context.mock.method(session, 'startTransaction', () => {});
  context.mock.method(session, 'inTransaction', () => true);
  context.mock.method(session, 'abortTransaction', async () => {});
  context.mock.method(session, 'endSession', async () => { throw new Error(CANARY); });
  let cleanup = 0;
  await assert.rejects(runTransaction(async () => session, async () => {
    return runTransaction(async () => session, async () => 1);
  }, { cleanupFailed: () => cleanup++ }), isCode('STATE_CONFLICT'));
  assert.equal(cleanup, 1);
  const commit = context.mock.method(session, 'commitTransaction', async () => {});
  await assert.rejects(runTransaction(async () => session, async ({ signal }) => {
    await new Promise<void>(resolve => signal.addEventListener('abort', () => resolve(), { once: true })); return 1;
  }, { milliseconds: 10 }), isCode('SERVICE_UNAVAILABLE'));
  assert.equal(commit.mock.calls.length, 0);
});

test('session acquisition is normalized; committed result survives session cleanup diagnostic', async context => {
  await assert.rejects(runTransaction(async () => { throw { name: 'MongoNotConnectedError', message: CANARY }; }, async () => 1),
    isCode('SERVICE_UNAVAILABLE'));
  const fake = fakeDatabase(); const session = await fake.adapter.startSession(); let active = false; let cleanup = 0;
  context.mock.method(session, 'startTransaction', () => { active = true; });
  context.mock.method(session, 'inTransaction', () => active);
  context.mock.method(session, 'commitTransaction', async () => { active = false; });
  context.mock.method(session, 'endSession', async () => { throw new Error(CANARY); });
  assert.equal(await runTransaction(async () => session, async () => 3, { cleanupFailed: () => cleanup++ }), 3);
  assert.equal(cleanup, 1);
});
