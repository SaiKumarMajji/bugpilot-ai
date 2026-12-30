import { readFileSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseDotenv } from 'dotenv';
import { z } from 'zod';
import { mongo } from 'mongoose';

export type Environment = Readonly<Record<string, string | undefined>>;
const ENVIRONMENT_NAMES = [
  'NODE_ENV', 'PORT', 'CLIENT_URL', 'MONGODB_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET',
  'JWT_ACCESS_EXPIRY', 'JWT_REFRESH_EXPIRY', 'AI_PROVIDER', 'GEMINI_API_KEY', 'GEMINI_MODEL',
  'GITHUB_APP_ID', 'GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET', 'GITHUB_PRIVATE_KEY_PATH',
  'GITHUB_INSTALLATION_ID', 'DEMO_MODE', 'GITHUB_CALLBACK_URL',
] as const;

function originSchema(httpsOnly = false) {
  return z.string().max(2_048).transform((value, context) => {
    try {
      const url = new URL(value);
      if (!['http:', 'https:'].includes(url.protocol) ||
          (httpsOnly && url.protocol !== 'https:') ||
          url.username || url.password || url.search || url.hash ||
          url.pathname !== '/' || value.includes('*') || value.includes('?') || value.includes('#') || /\s/.test(value)) {
        throw new Error('Invalid origin');
      }
      return url.origin;
    } catch {
      context.addIssue({ code: 'custom', message: 'Invalid origin' });
      return z.NEVER;
    }
  });
}

const durationSchema = z.string().regex(/^[1-9]\d{0,9}[smhd]$/).transform((value, context) => {
  const unit = value.slice(-1);
  const multiplier = unit === 's' ? 1 : unit === 'm' ? 60 : unit === 'h' ? 3_600 : 86_400;
  const seconds = Number(value.slice(0, -1)) * multiplier;
  if (!Number.isSafeInteger(seconds) || seconds > 2_147_483_647) {
    context.addIssue({ code: 'custom', message: 'Invalid duration' });
    return z.NEVER;
  }
  return seconds;
});
const secretSchema = z.string().min(32).max(4_096).refine(
  value => !/REPLACE|PLACEHOLDER|<|>/i.test(value), 'Configure an independent secret',
);
const identifierSchema = z.string().regex(/^[1-9]\d{0,31}$/);
const optionalText = z.string().min(1).max(4_096).optional();
const mongodbSchema = z.string().max(4_096).regex(/^mongodb(?:\+srv)?:\/\/[^\s\u0000-\u001f]+$/).refine(value => {
  try {
    // Constructor parses options only. Never connect, resolve DNS or read TLS files here.
    new mongo.MongoClient(value);
    const rest = value.slice(value.indexOf('://') + 3);
    const slash = rest.indexOf('/');
    const database = slash < 0 ? '' : rest.slice(slash + 1).split('?')[0];
    if (!database || /[\/\\. "$*<>:|?\u0000-\u001f]/.test(decodeURIComponent(database))) return false;
    const query = new URLSearchParams(value.split('?')[1] ?? '');
    for (const [name, setting] of query) {
      if (['tlsinsecure', 'tlsallowinvalidcertificates', 'tlsallowinvalidhostnames'].includes(name.toLowerCase()) && setting !== 'false') return false;
    }
  } catch { return false; }
  const authority = value.slice(value.indexOf('://') + 3).split(/[/?]/)[0] ?? '';
  const hosts = authority.slice(authority.lastIndexOf('@') + 1).split(',');
  if (!authority || authority.startsWith('@')) return false;
  if (value.startsWith('mongodb+srv://') && (hosts.length !== 1 || (hosts[0] ?? '').includes(':'))) return false;
  return hosts.every(host => {
    const match = /^(?:\[[0-9A-Fa-f:]+\]|[A-Za-z0-9][A-Za-z0-9.-]*)(?::([1-9]\d{0,4}))?$/.exec(host);
    return match !== null && (match[1] === undefined || Number(match[1]) <= 65_535);
  });
});
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  PORT: z.string().regex(/^[1-9]\d{0,4}$/).transform(Number).pipe(z.number().int().max(65_535)),
  CLIENT_URL: originSchema(),
  MONGODB_URI: mongodbSchema,
  JWT_ACCESS_SECRET: secretSchema,
  JWT_REFRESH_SECRET: secretSchema,
  JWT_ACCESS_EXPIRY: durationSchema,
  JWT_REFRESH_EXPIRY: durationSchema,
  DEMO_MODE: z.enum(['true', 'false']).transform(value => value === 'true'),
  AI_PROVIDER: z.enum(['gemini']).optional(),
  GEMINI_API_KEY: optionalText,
  GEMINI_MODEL: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/).optional(),
  GITHUB_APP_ID: identifierSchema.optional(),
  GITHUB_CLIENT_ID: z.string().regex(/^[A-Za-z0-9._-]{1,128}$/).optional(),
  GITHUB_CLIENT_SECRET: optionalText,
  GITHUB_PRIVATE_KEY_PATH: z.string().min(1).max(1_024).refine(v => !/[\u0000-\u001f]/.test(v)).optional(),
  GITHUB_INSTALLATION_ID: identifierSchema.optional(),
  GITHUB_CALLBACK_URL: z.string().max(2_048).optional(),
}).superRefine((value, context) => {
  const issue = (key: string) => context.addIssue({ code: 'custom', path: [key], message: 'Invalid configuration' });
  if (value.NODE_ENV === 'production' && !value.CLIENT_URL.startsWith('https://')) issue('CLIENT_URL');
  if (value.NODE_ENV === 'production') {
    const query = new URLSearchParams(value.MONGODB_URI.split('?')[1] ?? '');
    const pairs = [...query].map(([key, entry]) => [key.toLowerCase(), entry]);
    const disabled = pairs.some(([key, entry]) => ['tls', 'ssl'].includes(key) && entry !== 'true');
    const enabled = value.MONGODB_URI.startsWith('mongodb+srv://') || pairs.some(([key, entry]) => ['tls', 'ssl'].includes(key) && entry === 'true');
    if (disabled || !enabled) issue('MONGODB_URI');
  }
  if (value.JWT_ACCESS_SECRET === value.JWT_REFRESH_SECRET) issue('JWT_REFRESH_SECRET');
  if (value.AI_PROVIDER === 'gemini') {
    if (!value.GEMINI_API_KEY) issue('GEMINI_API_KEY');
    if (!value.GEMINI_MODEL) issue('GEMINI_MODEL');
  } else if (value.GEMINI_API_KEY || value.GEMINI_MODEL) {
    issue('AI_PROVIDER');
  }
  const githubKeys = ['GITHUB_APP_ID', 'GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET',
    'GITHUB_PRIVATE_KEY_PATH', 'GITHUB_CALLBACK_URL'] as const;
  const githubConfigured = githubKeys.some(key => value[key] !== undefined);
  if (githubConfigured) {
    for (const key of githubKeys) if (!value[key]) issue(key);
  }
  if (value.GITHUB_CALLBACK_URL) {
    try {
      const url = new URL(value.GITHUB_CALLBACK_URL);
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
          url.search || url.hash || value.GITHUB_CALLBACK_URL.includes('?') || value.GITHUB_CALLBACK_URL.includes('#') ||
          url.hostname.includes('*') || url.pathname !== '/api/v1/github/callback' ||
          (value.NODE_ENV === 'production' && url.protocol !== 'https:') ||
          /\s/.test(value.GITHUB_CALLBACK_URL)) issue('GITHUB_CALLBACK_URL');
    } catch { issue('GITHUB_CALLBACK_URL'); }
  }
});

export class ConfigurationError extends Error {
  readonly fields: readonly string[];
  constructor(fields: readonly string[]) {
    super('Configuration is invalid. Check the named settings.');
    this.name = 'ConfigurationError';
    this.fields = Object.freeze([...new Set(fields)]);
  }
}

const backendRoot = fileURLToPath(new URL('../../', import.meta.url));

export function parseEnvironment(input: Environment) {
  // Blank optional template settings mean unconfigured, not enabled integrations.
  const entries = ENVIRONMENT_NAMES.map(key => [key, input[key] === '' ? undefined : input[key]]);
  const result = schema.safeParse(Object.fromEntries(entries));
  if (!result.success) {
    throw new ConfigurationError(result.error.issues.map(issue => String(issue.path[0] ?? 'configuration')));
  }
  const value = result.data;
  return Object.freeze({
    http: Object.freeze({ mode: value.NODE_ENV, port: value.PORT, clientOrigin: value.CLIENT_URL }),
    database: Object.freeze({ uri: value.MONGODB_URI }),
    auth: Object.freeze({
      accessSecret: value.JWT_ACCESS_SECRET, refreshSecret: value.JWT_REFRESH_SECRET,
      accessExpirySeconds: value.JWT_ACCESS_EXPIRY, refreshExpirySeconds: value.JWT_REFRESH_EXPIRY,
    }),
    demoMode: value.DEMO_MODE,
    ai: Object.freeze({
      configured: value.AI_PROVIDER === 'gemini', enabled: false as const,
      provider: value.AI_PROVIDER, apiKey: value.GEMINI_API_KEY, model: value.GEMINI_MODEL,
    }),
    github: Object.freeze({
      configured: value.GITHUB_APP_ID !== undefined, enabled: false as const,
      appId: value.GITHUB_APP_ID, clientId: value.GITHUB_CLIENT_ID,
      clientSecret: value.GITHUB_CLIENT_SECRET,
      privateKeyPath: value.GITHUB_PRIVATE_KEY_PATH
        ? (isAbsolute(value.GITHUB_PRIVATE_KEY_PATH) ? value.GITHUB_PRIVATE_KEY_PATH : resolve(backendRoot, value.GITHUB_PRIVATE_KEY_PATH))
        : undefined,
      installationHint: value.GITHUB_INSTALLATION_ID, callbackUrl: value.GITHUB_CALLBACK_URL,
    }),
  });
}
export type AppConfig = ReturnType<typeof parseEnvironment>;
export type HttpConfig = AppConfig['http'];

/** No file is loaded implicitly. File values never override supplied process values. */
export function loadConfiguration(options: { source?: Environment; envFilePath?: string } = {}): AppConfig {
  let fromFile: Record<string, string> = {};
  if (options.envFilePath !== undefined) {
    try { fromFile = parseDotenv(readFileSync(options.envFilePath, 'utf8')); }
    catch { throw new ConfigurationError(['environmentFile']); }
  }
  const source = options.source ?? process.env;
  return parseEnvironment(Object.fromEntries(
    ENVIRONMENT_NAMES.map(key => [key, source[key] ?? fromFile[key]]),
  ));
}
