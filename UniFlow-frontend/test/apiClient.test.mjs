import test from 'node:test';
import assert from 'node:assert/strict';
import { apiRequest } from '../src/shared/api/client.ts';

test('Temporary GET failures retry once without logging credentials or query values', async t => {
  const warn = t.mock.method(console, 'warn', () => {});
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => {
    if (++calls === 1) return new Response('unavailable', { status: 503 });
    return Response.json({ data: ['ok'] });
  });
  assert.deepEqual(await apiRequest('/groups/123?code=private', { token: 'secret' }), ['ok']);
  assert.equal(calls, 2);
  assert.equal(warn.mock.calls[0].arguments[1].resource, '/groups/:id');
  assert.doesNotMatch(JSON.stringify(warn.mock.calls[0].arguments), /private|secret/);
});

test('Pending reads time out twice and release the caller', async t => {
  t.mock.method(console, 'warn', () => {});
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const fetch = t.mock.method(globalThis, 'fetch', (_, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason));
  }));
  const result = assert.rejects(apiRequest('/test'), /Сервер долго/);
  t.mock.timers.tick(10000);
  await new Promise(resolve => setImmediate(resolve));
  t.mock.timers.tick(10000);
  await result;
  assert.equal(fetch.mock.callCount(), 2);
});

test('Cancellation, authorization errors and writes never retry', async t => {
  const controller = new AbortController();
  const fetch = t.mock.method(globalThis, 'fetch', async (_, { signal, method }) => {
    if (method === 'POST') throw new TypeError('offline');
    if (fetch.mock.callCount() === 0) {
      controller.abort();
      throw signal.reason;
    }
    return Response.json({ error: {} }, { status: 401 });
  });
  await assert.rejects(apiRequest('/test', { signal: controller.signal }), { name: 'AbortError' });
  await assert.rejects(apiRequest('/test'), { status: 401 });
  await assert.rejects(apiRequest('/test', { method: 'POST' }), /offline/);
  assert.equal(fetch.mock.callCount(), 3);
});
