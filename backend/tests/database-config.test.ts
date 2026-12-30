import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ConfigurationError, parseEnvironment } from '../src/config/env.js';
import { environment } from './helpers/foundation.js';

test('MongoDB config requires explicit database, valid driver options and certificate validation', () => {
  for (const uri of ['mongodb://127.0.0.1:27017', 'mongodb://127.0.0.1:27017/',
    'mongodb://127.0.0.1:27017/bad%2Fname', 'mongodb://127.0.0.1:27017/test?unknownOption=true',
    'mongodb://127.0.0.1:27017/test?tlsInsecure=true',
    'mongodb://127.0.0.1:27017/test?tlsAllowInvalidCertificates=true',
    'mongodb://127.0.0.1:27017/test?tlsAllowInvalidHostnames=true']) {
    assert.throws(() => parseEnvironment({ ...environment(), MONGODB_URI: uri }), error =>
      error instanceof ConfigurationError && error.fields.includes('MONGODB_URI'));
  }
  const production = { ...environment(), NODE_ENV: 'production', CLIENT_URL: 'https://client.example.invalid' };
  for (const uri of [environment().MONGODB_URI, 'mongodb+srv://cluster.example.invalid/test?tls=false']) {
    assert.throws(() => parseEnvironment({ ...production, MONGODB_URI: uri }), ConfigurationError);
  }
  assert.doesNotThrow(() => parseEnvironment({ ...production, MONGODB_URI: 'mongodb://127.0.0.1:27017/test?tls=true' }));
  assert.doesNotThrow(() => parseEnvironment({ ...production, MONGODB_URI: 'mongodb+srv://cluster.example.invalid/test' }));
});
