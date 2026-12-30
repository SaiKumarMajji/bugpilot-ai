export type LogEvent =
  | { event: 'database_state'; state: 'disconnected' | 'connecting' | 'connected' | 'disconnecting' | 'failed';
      capability: 'unverified' | 'unsupported' | 'read_verified' }
  | { event: 'database_failure'; category: 'unavailable' | 'duplicate' | 'validation' | 'conflict' | 'transactions' | 'unexpected' }
  | { event: 'database_cleanup_failed' }
  | { event: 'http_request'; requestId: string; method: string; route: string; status: number; durationMs: number }
  | { event: 'request_error'; requestId: string; code: string; operational: boolean }
  | { event: 'server_started'; port: number }
  | { event: 'configuration_invalid'; fields: readonly string[] }
  | { event: 'server_start_failed' | 'server_error' | 'shutdown_started' |
      'shutdown_completed' | 'shutdown_forced' | 'shutdown_failed' };

export interface Logger {
  write(level: 'info' | 'warn' | 'error', event: LogEvent): void;
}

export function createLogger(writeLine: (line: string) => void = line => { process.stdout.write(line + '\n'); }): Logger {
  return {
    write(level, event) {
      // Rebuild an allowlist: accidental extra properties never reach the sink.
      let safe: object;
      switch (event.event) {
        case 'database_state':
          safe = { event: event.event, state: event.state, capability: event.capability }; break;
        case 'database_failure':
          safe = { event: event.event, category: event.category }; break;
        case 'http_request':
          safe = { event: event.event, requestId: event.requestId, method: event.method,
            route: event.route, status: event.status, durationMs: event.durationMs };
          break;
        case 'request_error':
          safe = { event: event.event, requestId: event.requestId, code: event.code, operational: event.operational };
          break;
        case 'server_started':
          safe = { event: event.event, port: event.port };
          break;
        case 'configuration_invalid':
          safe = { event: event.event, fields: event.fields.filter(field => /^[A-Za-z_]{1,64}$/.test(field)).slice(0, 20) };
          break;
        default: safe = { event: event.event };
      }
      writeLine(JSON.stringify({ timestamp: new Date().toISOString(), level, ...safe }));
    },
  };
}
