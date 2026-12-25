import assert from 'node:assert/strict';
import test from 'node:test';
import { JSONCodec } from 'nats';
import { NatsGateway } from '../infrastructure/nats/gateway.js';

test('identity errors retain their HTTP status and message', async () => {
  const gateway = new NatsGateway({});
  const codec = JSONCodec();
  for (const [code, statusCode] of [['ERR_UNAUTHORIZED', 401], ['REQUEST_VALIDATION_FAILED', 400], ['ERR_CONFLICT', 409], ['ERR_APP', 500]]) {
    const message = 'test message';
    gateway.connection = {
      isClosed: () => false,
      request: async () => ({ data: codec.encode({ error: { code, message } }) }),
    };
    for (const operation of ['authenticate', 'claim']) {
      await assert.rejects(gateway.request('backend.identities.v1.' + operation), { code, statusCode, message });
    }
  }
});
