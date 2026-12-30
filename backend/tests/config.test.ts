import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, isAbsolute } from 'node:path';
import { parseEnvironment, loadConfiguration, ConfigurationError } from '../src/config/env.js';
import { CANARY, environment } from './helpers/foundation.js';

test('synthetic core config parses numeric/boolean/duration values; integrations stay disabled', () => {
  const config = parseEnvironment(environment());
  assert.equal(config.http.port, 4000);
  assert.equal(config.demoMode, false);
  assert.equal(config.auth.accessExpirySeconds, 900);
  assert.equal(config.auth.refreshExpirySeconds, 604800);
  assert.equal(config.ai.configured, false);
  assert.equal(config.ai.enabled, false);
  assert.equal(config.github.configured, false);
  assert.equal(config.github.enabled, false);
  assert.ok(Object.isFrozen(config.http));
  assert.ok(Object.isFrozen(config.auth));
});

test('missing core settings fail with safe field names and no implicit defaults', () => {
  for (const key of Object.keys(environment())) {
    const input = environment();
    delete input[key];
    assert.throws(() => parseEnvironment(input), error =>
      error instanceof ConfigurationError && error.fields.includes(key));
  }
});

test('invalid environment, port, boolean, origin, URI, secret and duration are rejected without values', () => {
  const cases: [string, string][] = [
    ['NODE_ENV', CANARY], ['PORT', '0'], ['PORT', '65536'], ['PORT', '4e3'], ['PORT', '-1'],
    ['PORT', ' 4000'], ['DEMO_MODE', 'yes'], ['DEMO_MODE', 'FALSE'],
    ['CLIENT_URL', 'https://user:' + CANARY + '@example.invalid'],
    ['CLIENT_URL', 'https://example.invalid/path'], ['CLIENT_URL', 'https://*.example.invalid'],
    ['CLIENT_URL', 'https://example.invalid?code=' + CANARY], ['CLIENT_URL', 'not-a-url'],
    ['CLIENT_URL', 'https://example.invalid?'], ['CLIENT_URL', 'https://example.invalid/#'],
    ['MONGODB_URI', 'https://example.invalid/' + CANARY],
    ['MONGODB_URI', 'mongodb:///database'], ['MONGODB_URI', 'mongodb://host:99999'],
    ['MONGODB_URI', 'mongodb+srv://host:27017/database'],
    ['JWT_ACCESS_SECRET', CANARY], ['JWT_REFRESH_SECRET', '<REPLACE_WITH_GENERATED_SECRET>'],
    ['JWT_ACCESS_EXPIRY', '1000'], ['JWT_ACCESS_EXPIRY', '0s'], ['JWT_REFRESH_EXPIRY', '9999999999d'],
  ];
  for (const [key, value] of cases) {
    try { parseEnvironment({ ...environment(), [key]: value }); assert.fail('Expected rejection for ' + key); }
    catch (error: unknown) {
      assert.ok(error instanceof ConfigurationError);
      assert.ok(error.fields.includes(key));
      assert.ok(!String(error).includes(CANARY));
      assert.ok(!JSON.stringify(error).includes(CANARY));
    }
  }
  const input = environment();
  input.JWT_REFRESH_SECRET = input.JWT_ACCESS_SECRET ?? '';
  assert.throws(() => parseEnvironment(input), ConfigurationError);
});

test('production origin/callback require HTTPS; complete optional integrations validate but never enable', () => {
  const input = { ...environment(), NODE_ENV: 'production', CLIENT_URL: 'https://client.example.invalid',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/synthetic_not_connected?tls=true',
    AI_PROVIDER: 'gemini', GEMINI_API_KEY: CANARY, GEMINI_MODEL: 'synthetic-model-not-used',
    GITHUB_APP_ID: '123', GITHUB_CLIENT_ID: 'synthetic-client', GITHUB_CLIENT_SECRET: CANARY,
    GITHUB_PRIVATE_KEY_PATH: 'synthetic-do-not-open.pem',
    GITHUB_CALLBACK_URL: 'https://api.example.invalid/api/v1/github/callback',
    GITHUB_INSTALLATION_ID: '456' };
  const config = parseEnvironment(input);
  assert.equal(config.ai.configured, true);
  assert.equal(config.ai.enabled, false);
  assert.equal(config.github.configured, true);
  assert.equal(config.github.enabled, false);
  assert.ok(isAbsolute(config.github.privateKeyPath ?? ''));
  assert.throws(() => parseEnvironment({ ...input, CLIENT_URL: 'http://client.example.invalid' }), ConfigurationError);
  assert.throws(() => parseEnvironment({ ...input, GITHUB_CALLBACK_URL: 'http://api.example.invalid/api/v1/github/callback' }), ConfigurationError);
  assert.throws(() => parseEnvironment({ ...input, GITHUB_CALLBACK_URL: 'https://*.example.invalid/api/v1/github/callback' }), ConfigurationError);
  assert.throws(() => parseEnvironment({ ...input, GITHUB_CALLBACK_URL: 'https://api.example.invalid/wrong' }), ConfigurationError);
});

test('partial optional integration groups fail; blank groups are unconfigured; hint alone grants nothing', () => {
  for (const extra of [
    { AI_PROVIDER: 'gemini' }, { AI_PROVIDER: 'other' }, { GEMINI_API_KEY: CANARY },
    { GITHUB_APP_ID: '123' }, { GITHUB_INSTALLATION_ID: '0' },
    { GITHUB_CALLBACK_URL: 'javascript:forbidden' },
  ]) assert.throws(() => parseEnvironment({ ...environment(), ...extra }), ConfigurationError);
  const config = parseEnvironment({ ...environment(), AI_PROVIDER: '', GEMINI_API_KEY: '',
    GEMINI_MODEL: '', GITHUB_APP_ID: '', GITHUB_CALLBACK_URL: '', GITHUB_INSTALLATION_ID: '123' });
  assert.equal(config.github.configured, false);
  assert.equal(config.github.installationHint, '123');
});

test('environment loading is explicit, synthetic and process-source values take precedence', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'bugpilot-foundation-'));
  try {
    const path = join(folder, 'synthetic.env');
    await writeFile(path, Object.entries(environment()).map(([key, value]) => key + '=' + value).join('\n'));
    const config = loadConfiguration({ source: { PORT: '4321' }, envFilePath: path });
    assert.equal(config.http.port, 4321);
    assert.equal(loadConfiguration({ source: environment() }).http.port, 4000);
    assert.throws(() => loadConfiguration({ source: {}, envFilePath: join(folder, 'not-found') }),
      error => error instanceof ConfigurationError && error.fields[0] === 'environmentFile' &&
        !String(error).includes(folder));
  } finally {
    await rm(join(folder, 'synthetic.env'), { force: true });
    await rmdir(folder);
  }
});
