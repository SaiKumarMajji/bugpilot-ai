import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Router } from 'express';
import { z } from 'zod';
import { AppError } from '../src/utils/app-error.js';
import { sendSuccess, sendCollection, sendNoContent } from '../src/utils/response.js';
import { getRequestId, routeLabel } from '../src/middleware/request-context.js';
import { validateRequest } from '../src/middleware/validate.js';
import { CANARY, withHttp, errorBody, successBody } from './helpers/foundation.js';

function fixtureRouter(): Router {
  const router = Router();
  router.get('/test-success', routeLabel('test:success'), (request, response) => {
    sendSuccess(response, { label: 'synthetic' }, { requestId: getRequestId(request) });
  });
  router.get('/test-list', (request, response) => {
    sendCollection(response, [], { requestId: getRequestId(request) },
      { limit: 20, hasMore: false, nextCursor: null });
  });
  router.delete('/test-empty', (_request, response) => { sendNoContent(response); });
  router.post('/test-validate/:id', validateRequest(z.strictObject({
    body: z.strictObject({ label: z.string().min(1).transform(value => value.toUpperCase()) }),
    params: z.strictObject({ id: z.string().regex(/^[0-9a-f]{24}$/) }),
    query: z.strictObject({ limit: z.string().regex(/^[1-9]\d?$/).transform(Number) }),
    headers: z.object({ 'x-test-mode': z.literal('synthetic') }),
  }), (input, request, response) => {
    sendSuccess(response, { label: input.body.label, limit: input.query.limit,
      originalLimitType: typeof request.query.limit }, { requestId: getRequestId(request) });
  }));
  router.get('/test-known', () => { throw new AppError('SERVICE_UNAVAILABLE'); });
  router.get('/test-sync', () => { throw new Error(CANARY + ':synthetic/private/path'); });
  router.get('/test-async', async () => { await Promise.resolve(); throw new Error(CANARY); });
  router.get('/test-non-error', (_request, _response, next) => { next({ sensitive: CANARY }); });
  router.get('/test-zod', () => { z.string({ error: CANARY }).parse(123); });
  router.get('/test-sent', async (_request, response) => {
    response.write('synthetic partial');
    await Promise.resolve();
    throw new Error(CANARY);
  });
  return router;
}

test('production router has no business placeholders and returns canonical404', async () => {
  await withHttp(undefined, async base => {
    for (const path of ['/api/v1/unknown', '/outside']) {
      const response = await fetch(base + path);
      assert.equal(response.status, 404);
      const body = errorBody.parse(await response.json());
      assert.equal(body.error.code, 'RESOURCE_UNAVAILABLE');
      assert.equal(response.headers.get('X-Request-ID'), body.meta.requestId);
      assert.equal(response.headers.get('Cache-Control'), 'no-store');
    }
  });
});

test('success, collection metadata and204 semantics match the approved envelopes', async () => {
  await withHttp(fixtureRouter(), async base => {
    const response = await fetch(base + '/api/v1/test-success');
    const body = successBody.parse(await response.json());
    assert.equal(response.status, 200);
    assert.deepEqual(body.data, { label: 'synthetic' });
    assert.equal(body.meta.requestId, response.headers.get('X-Request-ID'));
    const list = successBody.parse(await (await fetch(base + '/api/v1/test-list')).json());
    assert.deepEqual(list.data, { items: [] });
    assert.deepEqual(list.meta.page, { limit: 20, hasMore: false, nextCursor: null });
    const empty = await fetch(base + '/api/v1/test-empty', { method: 'DELETE' });
    assert.equal(empty.status, 204);
    assert.equal(await empty.text(), '');
    assert.equal(empty.headers.get('Content-Type'), null);
  });
});

test('request identifiers are generated or accepted only with bounded safe syntax', async () => {
  await withHttp(fixtureRouter(), async base => {
    const ids = new Set<string>();
    for (const incoming of [undefined, 'client-safe_123', 'contains spaces', 'x'.repeat(65)]) {
      const response = await fetch(base + '/api/v1/test-success',
        { headers: incoming ? { 'X-Request-ID': incoming } : {} });
      const body = successBody.parse(await response.json());
      const id = response.headers.get('X-Request-ID');
      assert.ok(id && /^[A-Za-z0-9_-]{1,64}$/.test(id));
      assert.equal(body.meta.requestId, id);
      if (incoming === 'client-safe_123') assert.equal(id, incoming);
      else { assert.notEqual(id, incoming); assert.ok(!ids.has(id)); }
      ids.add(id);
    }
  });
});

test('typed body/params/query/header validation preserves transformed values without mutating Express query', async () => {
  await withHttp(fixtureRouter(), async base => {
    const url = base + '/api/v1/test-validate/000000000000000000000001?limit=2';
    const send = (target: string, body: string, extra: Record<string, string> = {}) => fetch(target, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Test-Mode': 'synthetic', ...extra }, body,
    });
    const valid = await send(url, '{"label":"ok"}');
    assert.equal(valid.status, 200);
    assert.deepEqual(successBody.parse(await valid.json()).data,
      { label: 'OK', limit: 2, originalLimitType: 'string' });
    for (const [target, body, headers] of [
      [url, '{"label":""}', {}],
      [url, '{"label":"ok","ownerId":"' + CANARY + '"}', {}],
      [url.replace('000000000000000000000001', 'invalid'), '{"label":"ok"}', {}],
      [url.replace('limit=2', 'limit=no'), '{"label":"ok"}', {}],
      [url, '{"label":"ok"}', { 'X-Test-Mode': 'wrong' }],
    ] satisfies [string, string, Record<string, string>][]) {
      const response = await send(target, body, headers);
      assert.equal(response.status, 400);
      const error = errorBody.parse(await response.json());
      assert.equal(error.error.code, 'VALIDATION_ERROR');
      assert.ok(error.error.fields?.length);
      assert.ok(!JSON.stringify(error).includes(CANARY));
    }
  });
});

test('JSON boundary rejects malformed, duplicate/escaped duplicate, unsafe, deep and nonobject bodies', async () => {
  await withHttp(fixtureRouter(), async base => {
    const bodies = ['{"label":', '{"label":"a","label":"b"}',
      '{"label":"a","\\u006cabel":"b"}', '{"__proto__":{}}',
      '{"constructor":{}}', '{"$where":"bad"}', '{"a.b":1}',
      '[]', '"text"', '{"n":1e999}', '{"n":01}', '{"n":true,}',
      '{"n":' + '['.repeat(11) + '0' + ']'.repeat(11) + '}'];
    for (const body of bodies) {
      const response = await fetch(base + '/api/v1/no-such-route',
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
      assert.equal(response.status, 400);
      assert.equal(errorBody.parse(await response.json()).error.code, 'VALIDATION_ERROR');
    }
    const valid = await fetch(base + '/api/v1/unknown', { method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"note":"escaped quote \\" and slash \\\\","nested":{"a":1},"array":[null,true,false,-1.25e2]}' });
    assert.equal(valid.status, 404);
    await valid.text();
    const atDepth = await fetch(base + '/api/v1/unknown', { method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"nested":' + '['.repeat(9) + '0' + ']'.repeat(9) + '}' });
    assert.equal(atDepth.status, 404);
    await atDepth.text();
    const invalidUtf8 = await fetch(base + '/api/v1/unknown', { method: 'POST',
      headers: { 'Content-Type': 'application/json' }, body: new Uint8Array([123, 34, 97, 34, 58, 34, 255, 34, 125]) });
    assert.equal(invalidUtf8.status, 400);
    await invalidUtf8.text();
  });
});

test('body byte limits, unsupported content/encoding and unsafe query structure are enforced', async () => {
  await withHttp(fixtureRouter(), async base => {
    const overhead = Buffer.byteLength(JSON.stringify({ note: '' }));
    const exact = await fetch(base + '/api/v1/unknown', { method: 'POST',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note: 'x'.repeat(65_536 - overhead) }) });
    assert.equal(exact.status, 404);
    await exact.text();
    const oversized = await fetch(base + '/api/v1/unknown', { method: 'POST',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note: 'x'.repeat(65_536) }) });
    assert.equal(oversized.status, 413);
    assert.equal(errorBody.parse(await oversized.json()).error.code, 'INPUT_TOO_LARGE');
    const unicode = await fetch(base + '/api/v1/unknown', { method: 'POST',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note: '💥'.repeat(17_000) }) });
    assert.equal(unicode.status, 413);
    await unicode.text();
    for (const type of ['text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data; boundary=x',
      'application/json; charset=iso-8859-1']) {
      const response = await fetch(base + '/api/v1/unknown',
        { method: 'POST', headers: { 'Content-Type': type }, body: '{}' });
      assert.equal(response.status, 415);
      await response.text();
    }
    const compressed = await fetch(base + '/api/v1/unknown', { method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Encoding': 'gzip' }, body: '{}' });
    assert.equal(compressed.status, 415);
    await compressed.text();
    for (const query of ['limit=1&limit=2', '%24where=x', 'filter%5B%24ne%5D=x', '__proto__=x']) {
      const response = await fetch(base + '/api/v1/unknown?' + query);
      assert.equal(response.status, 400);
      await response.text();
    }
  });
});

test('all expected/unexpected/async/non-Error/Zod failures stay safe and centrally logged', async () => {
  await withHttp(fixtureRouter(), async (base, logs) => {
    for (const [path, status, code] of [
      ['test-known', 503, 'SERVICE_UNAVAILABLE'], ['test-sync', 500, 'INTERNAL_ERROR'],
      ['test-async', 500, 'INTERNAL_ERROR'], ['test-non-error', 500, 'INTERNAL_ERROR'],
      ['test-zod', 400, 'VALIDATION_ERROR'],
    ] satisfies [string, number, string][]) {
      const response = await fetch(base + '/api/v1/' + path);
      assert.equal(response.status, status);
      const error = errorBody.parse(await response.json());
      assert.equal(error.error.code, code);
      assert.ok(!JSON.stringify(error).includes(CANARY));
      assert.ok(!JSON.stringify(error).includes('stack'));
      assert.equal(error.meta.requestId, response.headers.get('X-Request-ID'));
    }
    assert.ok(logs.some(line => line.includes('"event":"request_error"') && line.includes('INTERNAL_ERROR')));
    assert.ok(!logs.join('').includes(CANARY));
  });
});

test('allowed exact credentialed CORS and security headers; rejected origins cannot reflect or disclose', async () => {
  await withHttp(fixtureRouter(), async base => {
    const allowed = await fetch(base + '/api/v1/test-success', { headers: { Origin: 'http://localhost:5173' } });
    assert.equal(allowed.status, 200);
    assert.equal(allowed.headers.get('Access-Control-Allow-Origin'), 'http://localhost:5173');
    assert.equal(allowed.headers.get('Access-Control-Allow-Credentials'), 'true');
    assert.equal(allowed.headers.get('X-Powered-By'), null);
    assert.equal(allowed.headers.get('X-Content-Type-Options'), 'nosniff');
    assert.ok(allowed.headers.get('Content-Security-Policy'));
    await allowed.text();
    const denied = await fetch(base + '/api/v1/test-success', { headers: { Origin: 'https://untrusted.example.invalid' } });
    assert.equal(denied.status, 403);
    assert.equal(denied.headers.get('Access-Control-Allow-Origin'), null);
    assert.equal(errorBody.parse(await denied.json()).error.code, 'ORIGIN_FORBIDDEN');
    const preflight = await fetch(base + '/api/v1/test-success', { method: 'OPTIONS', headers: {
      Origin: 'http://localhost:5173', 'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type,x-csrf-token',
    } });
    assert.equal(preflight.status, 204);
    assert.equal(await preflight.text(), '');
    assert.ok(preflight.headers.get('Access-Control-Allow-Headers')?.includes('X-CSRF-Token'));
    assert.ok(!preflight.headers.get('Access-Control-Allow-Methods')?.includes('PUT'));
    assert.ok(preflight.headers.get('Access-Control-Expose-Headers')?.includes('X-Request-ID'));
  });
});

test('logs contain only route labels and safe metadata, never request headers/body/query/source markers', async () => {
  await withHttp(fixtureRouter(), async (base, logs) => {
    const response = await fetch(base + '/api/v1/private-' + CANARY + '?code=' + CANARY, {
      method: 'POST', headers: { 'Content-Type': 'application/json',
        Authorization: 'Bearer ' + CANARY, Cookie: 'session=' + CANARY },
      body: JSON.stringify({ evidence: CANARY }),
    });
    assert.equal(response.status, 404);
    await response.text();
    const all = logs.join('\n');
    assert.ok(all.includes('"route":"unmatched"'));
    assert.ok(!all.includes(CANARY));
    assert.ok(!all.includes('Authorization'));
    assert.ok(!all.includes('Cookie'));
    assert.ok(!all.includes('evidence'));
    assert.ok(logs.every(line => { const value: unknown = JSON.parse(line); return value !== null; }));
  });
});

test('already-sent errors terminate the response without default raw error logging', async () => {
  await withHttp(fixtureRouter(), async (base, logs) => {
    try { const response = await fetch(base + '/api/v1/test-sent'); await response.text(); }
    catch { /* Expected aborted response, never raw provider text. */ }
    assert.ok(logs.some(line => line.includes('"event":"request_error"')));
    assert.ok(!logs.join('').includes(CANARY));
  });
});
