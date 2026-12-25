import assert from 'node:assert/strict';
import test from 'node:test';
import { loadOpenapiRoutes } from '../src/lib/openapi.js';
import { subscribeNatsRoutes } from '../src/infrastructure/natsSubscribe.js';
import Gateway from '../src/infrastructure/gateway.js';
import chat from '../src/controllers/assistant/chat.js';

test('identity commands validate JSON without HTTP headers', async () => {
  const routes = await loadOpenapiRoutes('src/docs/nats/openapi.yml');
  const identity = { provider: 'telegram', applicationId: '123', externalUserId: '456' };
  const cases = {
    authenticateIdentity: identity,
    claimIdentity: { ...identity, sourceId: 'vyatsu', email: 'test@example.org', verifier: 'a'.repeat(64) },
  };
  for (const [operationId, body] of Object.entries(cases)) {
    const [receive] = subscribeNatsRoutes({
      natsGateway: { subscribe: (subject, callback) => callback },
      routes: [routes.find((route) => route.operationId === operationId)],
      operations: { [operationId]: ({ payload }) => payload },
    });
    let result;
    const reply = (value) => { result = value; };
    await receive({ payload: { payload: body }, headers: {}, reply });
    assert.deepEqual(result.data, body);
    await receive({ payload: { payload: { ...body, externalUserId: '' } }, headers: {}, reply });
    assert.equal(result.error.code, 'REQUEST_VALIDATION_FAILED');
  }
});

test('assistant uses one response envelope and separates upstream failures from user auth', async (t) => {
  const answer = { answer: 'ok', sources: [], results: [] };
  const request = () => Gateway.handler({ route: { handler: chat }, request: { payload: { query: 'test' } } });
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(answer));
  assert.deepEqual(await request(), { statusCode: 200, data: answer });
  for (const [status, expected] of [[401, 503], [429, 429], [200, 503]]) {
    fetch.mock.mockImplementation(async () => new Response('invalid JSON', { status }));
    assert.equal((await request()).statusCode, expected);
  }
});
