import { AsyncLocalStorage } from 'node:async_hooks';
import type { ClientSession } from 'mongoose';
import { DATABASE_POLICY } from '../config/database-policy.js';
import { AppError } from './app-error.js';
import { normalizeDatabaseError } from './database-error.js';

export type TransactionContext = Readonly<{ session: ClientSession; signal: AbortSignal }>;
const active = new AsyncLocalStorage<boolean>();

export async function bounded<T>(work: Promise<T>, milliseconds: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([work, new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => reject(new AppError('SERVICE_UNAVAILABLE')), milliseconds);
    })]);
  } finally { if (timer) clearTimeout(timer); }
}

/** Core driver API: one callback/commit attempt, no speculative replay of unknown commits. */
export async function runTransaction<T>(
  startSession: () => Promise<ClientSession>,
  work: (context: TransactionContext) => Promise<T>,
  options: { milliseconds?: number; cleanupFailed?: () => void } = {},
): Promise<T> {
  if (active.getStore()) throw new AppError('STATE_CONFLICT');
  return active.run(true, async () => {
    const abort = new AbortController();
    // Session creation on an already connected client is local, not a server operation.
    let session: ClientSession;
    try { session = await startSession(); }
    catch (error: unknown) { throw normalizeDatabaseError(error); }
    try {
      session.startTransaction({ readConcern: { level: 'snapshot' },
        writeConcern: { w: 'majority', wtimeoutMS: DATABASE_POLICY.maxCommitTimeMS },
        readPreference: 'primary', maxCommitTimeMS: DATABASE_POLICY.maxCommitTimeMS });
      const result = await bounded((async () => {
        const value = await work({ session, signal: abort.signal });
        if (abort.signal.aborted || !session.inTransaction()) throw new AppError('SERVICE_UNAVAILABLE');
        await session.commitTransaction();
        return value;
      })(), options.milliseconds ?? DATABASE_POLICY.transactionMilliseconds);
      return result;
    } catch (error: unknown) {
      abort.abort();
      try {
        if (session.inTransaction()) await bounded(session.abortTransaction(), DATABASE_POLICY.cleanupMilliseconds);
      } catch { options.cleanupFailed?.(); }
      throw normalizeDatabaseError(error);
    } finally {
      try { await bounded(session.endSession(), DATABASE_POLICY.cleanupMilliseconds); }
      catch {
        options.cleanupFailed?.();
        // A known successful commit is still successful; never invite duplicate replay.
      }
    }
  });
}
