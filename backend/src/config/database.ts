import type { ClientSession } from 'mongoose';
import { ConfigurationError, type AppConfig } from './env.js';
import { DATABASE_POLICY } from './database-policy.js';
import { AppError } from '../utils/app-error.js';
import { databaseFailure } from '../utils/database-error.js';
import { bounded, runTransaction, type TransactionContext } from '../utils/transaction.js';
import type { Logger } from '../utils/logger.js';

export interface DatabaseAdapter {
  open(uri: string): Promise<void>;
  hello(): Promise<unknown>;
  verifyReadTransaction(): Promise<void>;
  startSession(): Promise<ClientSession>;
  close(force?: boolean): Promise<void>;
  onState(listener: (event: 'connected' | 'disconnected' | 'error') => void): () => void;
}
export type DatabaseState = 'disconnected' | 'connecting' | 'connected' | 'disconnecting' | 'failed';
export type TransactionCapability = 'unverified' | 'unsupported' | 'read_verified';
export function supportedTopology(hello: unknown): boolean {
  if (typeof hello !== 'object' || hello === null) return false;
  if (!('logicalSessionTimeoutMinutes' in hello) || typeof hello.logicalSessionTimeoutMinutes !== 'number' ||
      !Number.isFinite(hello.logicalSessionTimeoutMinutes) || hello.logicalSessionTimeoutMinutes <= 0 ||
      !Number.isSafeInteger(hello.logicalSessionTimeoutMinutes) ||
      !('maxWireVersion' in hello) || typeof hello.maxWireVersion !== 'number' || !Number.isSafeInteger(hello.maxWireVersion)) return false;
  return ('setName' in hello && typeof hello.setName === 'string' && hello.setName.length > 0 && hello.maxWireVersion >= 7) ||
    ('msg' in hello && hello.msg === 'isdbgrid' && hello.maxWireVersion >= 8);
}

export function createDatabaseManager(config: AppConfig['database'], adapter: DatabaseAdapter, logger: Logger,
  options: { startupMilliseconds?: number; now?: () => number; monitorMilliseconds?: number } = {}) {
  let state: DatabaseState = 'disconnected';
  let capability: TransactionCapability = 'unverified';
  let verifiedAt = 0;
  let generation = 0;
  let shuttingDown = false;
  let opening: Promise<void> | undefined;
  let outstanding: Promise<void> | undefined;
  let closing: Promise<void> | undefined;
  let checking: Promise<void> | undefined;
  let monitor: ReturnType<typeof setInterval> | undefined;
  const now = options.now ?? Date.now;
  const record = () => logger.write('info', { event: 'database_state', state, capability });
  const invalidate = () => { generation++; capability = 'unverified'; verifiedAt = 0; };
  const unsubscribe = adapter.onState(event => {
    if (shuttingDown) return;
    invalidate();
    if (event !== 'connected') { state = event === 'error' ? 'failed' : 'disconnected'; record(); }
    else if (!opening) {
      // Driver-managed recovery, not a second application connect loop.
      state = 'connecting'; record();
      void check().then(() => { if (!shuttingDown) { state = 'connected'; record(); } }, () => {
        if (!shuttingDown) { state = 'failed'; record(); }
      });
    }
  });
  async function check(): Promise<void> {
    if (checking) return checking;
    const epoch = generation;
    checking = (async () => {
      const hello = await bounded(adapter.hello(), DATABASE_POLICY.operationMilliseconds);
      if (shuttingDown || epoch !== generation) throw new AppError('SERVICE_UNAVAILABLE');
      if (!supportedTopology(hello)) {
        capability = 'unsupported'; throw new AppError('TRANSACTIONS_REQUIRED');
      }
      await bounded(adapter.verifyReadTransaction(), DATABASE_POLICY.transactionMilliseconds + DATABASE_POLICY.cleanupMilliseconds * 2);
      if (shuttingDown || epoch !== generation) throw new AppError('SERVICE_UNAVAILABLE');
      capability = 'read_verified'; verifiedAt = now();
    })().catch((error: unknown) => {
      if (epoch === generation && capability !== 'unsupported') capability = 'unverified';
      logger.write('warn', { event: 'database_failure', category: databaseFailure(error) });
      throw error instanceof AppError ? error : new AppError('SERVICE_UNAVAILABLE');
    }).finally(() => { checking = undefined; });
    return checking;
  }
  function connect(): Promise<void> {
    if (shuttingDown) return Promise.reject(new AppError('SERVICE_UNAVAILABLE'));
    if (opening) return opening;
    if (outstanding) return Promise.reject(new AppError('SERVICE_UNAVAILABLE'));
    if (state === 'connected') return check();
    // Central config remains the trust boundary; reject accidental empty direct injection too.
    if (!config.uri) return Promise.reject(new ConfigurationError(['MONGODB_URI']));
    state = 'connecting'; invalidate(); record();
    let cancelled = false;
    opening = (async () => {
      try {
        const attempt = (async () => {
          await adapter.open(config.uri);
          if (cancelled || shuttingDown) {
            await adapter.close(true); throw new AppError('SERVICE_UNAVAILABLE');
          }
          await check();
        })();
        outstanding = attempt;
        const settled = () => { if (outstanding === attempt) outstanding = undefined; };
        void attempt.then(settled, settled);
        await bounded(attempt,
          options.startupMilliseconds ?? DATABASE_POLICY.startupMilliseconds);
        if (shuttingDown) throw new AppError('SERVICE_UNAVAILABLE');
        state = 'connected'; record();
        if (!monitor) {
          monitor = setInterval(() => {
            if (shuttingDown || state === 'disconnected' || state === 'disconnecting') return;
            void check().then(() => { if (!shuttingDown) state = 'connected'; }, () => {
              if (!shuttingDown) { state = 'failed'; record(); }
            });
          }, options.monitorMilliseconds ?? DATABASE_POLICY.monitorMilliseconds);
          monitor.unref();
        }
      } catch (error: unknown) {
        cancelled = true;
        invalidate();
        if (error instanceof AppError && error.code === 'TRANSACTIONS_REQUIRED') capability = 'unsupported';
        if (!shuttingDown) state = 'failed';
        record();
        try { await bounded(adapter.close(true), DATABASE_POLICY.cleanupMilliseconds); }
        catch { logger.write('error', { event: 'database_cleanup_failed' }); }
        throw error instanceof AppError ? error : new AppError('SERVICE_UNAVAILABLE');
      } finally { opening = undefined; }
    })();
    return opening;
  }
  function beginShutdown(): void {
    shuttingDown = true; invalidate();
    if (monitor) { clearInterval(monitor); monitor = undefined; }
  }
  function close(): Promise<void> {
    if (closing) return closing;
    beginShutdown(); state = 'disconnecting'; record();
    closing = (async () => {
      try {
        // Closing the underlying connection also interrupts a pending open; bounded regardless.
        await bounded(adapter.close(true), DATABASE_POLICY.cleanupMilliseconds);
        state = 'disconnected'; record();
      } catch {
        state = 'failed'; logger.write('error', { event: 'database_cleanup_failed' });
        throw new AppError('SERVICE_UNAVAILABLE');
      } finally { unsubscribe(); }
    })();
    return closing;
  }
  function isReady(): boolean {
    return !shuttingDown && state === 'connected' && capability === 'read_verified' &&
      now() - verifiedAt <= DATABASE_POLICY.readinessFreshMilliseconds;
  }
  return {
    connect, close, beginShutdown, isReady,
    status: () => Object.freeze({ state, capability, shuttingDown }),
    async transaction<T>(work: (context: TransactionContext) => Promise<T>): Promise<T> {
      if (!isReady()) throw new AppError(capability === 'unsupported' ? 'TRANSACTIONS_REQUIRED' : 'SERVICE_UNAVAILABLE');
      return runTransaction(() => adapter.startSession(), work, {
        cleanupFailed: () => logger.write('error', { event: 'database_cleanup_failed' }),
      });
    },
  };
}
export type DatabaseManager = ReturnType<typeof createDatabaseManager>;
