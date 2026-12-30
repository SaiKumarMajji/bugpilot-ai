import { createConnection, type ClientSession, type Connection } from 'mongoose';
import { DATABASE_POLICY } from './database-policy.js';
import type { DatabaseAdapter } from './database.js';
import { runTransaction } from '../utils/transaction.js';

/** Allocated only by explicit composition, never as a module singleton. */
export function createMongooseAdapter(): DatabaseAdapter & { readonly connection: Connection } {
  const connection: Connection = createConnection();
  // Keep a sink even after manager teardown: late driver errors must never become
  // uncaught EventEmitter errors carrying a sensitive original driver message.
  connection.on('error', () => {});
  return {
    connection,
    async open(uri) {
      await connection.openUri(uri, {
        // Pass only supported driver/Mongoose options, not application policy keys.
        connectTimeoutMS: DATABASE_POLICY.connectTimeoutMS,
        serverSelectionTimeoutMS: DATABASE_POLICY.serverSelectionTimeoutMS,
        socketTimeoutMS: DATABASE_POLICY.socketTimeoutMS,
        waitQueueTimeoutMS: DATABASE_POLICY.waitQueueTimeoutMS,
        maxPoolSize: DATABASE_POLICY.maxPoolSize, minPoolSize: DATABASE_POLICY.minPoolSize,
        autoCreate: false, autoIndex: false, bufferCommands: false,
        retryReads: false, retryWrites: false,
      });
    },
    async hello() {
      if (!connection.db) throw new Error('Database unavailable.');
      return connection.db.admin().command({ hello: 1, maxTimeMS: DATABASE_POLICY.operationMilliseconds });
    },
    async verifyReadTransaction() {
      if (!connection.db) throw new Error('Database unavailable.');
      const db = connection.db;
      await runTransaction(() => connection.startSession(), async ({ session, signal }) => {
        // Reading a missing collection creates no collection/document/index.
        await db.collection('__bugpilot_capability').findOne({}, {
          session, signal, maxTimeMS: DATABASE_POLICY.operationMilliseconds, projection: { _id: 1 },
        });
      });
    },
    startSession: (): Promise<ClientSession> => connection.startSession(),
    async close(force = false) { await connection.close(force); },
    onState(listener) {
      const connected = () => listener('connected');
      const disconnected = () => listener('disconnected');
      const failure = () => listener('error');
      connection.on('connected', connected);
      connection.on('disconnected', disconnected);
      connection.on('error', failure);
      return () => {
        connection.off('connected', connected); connection.off('disconnected', disconnected); connection.off('error', failure);
      };
    },
  };
}
