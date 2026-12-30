import { EventEmitter } from 'node:events';
import { mongo, type ClientSession } from 'mongoose';
import type { DatabaseAdapter } from '../../src/config/database.js';

/** Unit double only. It never opens a client or verifies a real deployment. */
export function fakeDatabase() {
  const events = new EventEmitter();
  const calls = { open: 0, close: 0, read: 0, sessions: 0 };
  const client = new mongo.MongoClient('mongodb://127.0.0.1:1/unit_double_never_connected');
  const adapter: DatabaseAdapter = {
    async open() { calls.open++; },
    async close() { calls.close++; },
    async hello() { return { setName: 'unit', maxWireVersion: 25, logicalSessionTimeoutMinutes: 30 }; },
    async verifyReadTransaction() { calls.read++; },
    async startSession(): Promise<ClientSession> { calls.sessions++; return client.startSession(); },
    onState(listener) { events.on('state', listener); return () => { events.off('state', listener); }; },
  };
  return { adapter, calls, emit: (state: 'connected' | 'disconnected' | 'error') => events.emit('state', state) };
}
