import test from 'node:test';
import assert from 'node:assert/strict';
import startAuthTiming from '../infrastructure/authTiming.js';

test('auth timing correlates HTTP and backend logs without recording credentials', (t) => {
  const logs = t.mock.method(console, 'info', () => {});
  for (const status of [200, 400, 401, 409, 500]) {
    const headers = new Map();
    const response = { setHeader: (name, value) => headers.set(name, value) };
    const finish = startAuthTiming(response, 'claimBotIdentity', 'test-request', 'max');
    finish(status);
    const record = JSON.parse(logs.mock.calls.at(-1).arguments[0]);
    assert.ok(record.durationMs >= 0);
    assert.deepEqual(record, {
      event: 'auth.request.completed',
      requestId: 'test-request',
      operation: 'claimBotIdentity',
      provider: 'max',
      statusCode: status,
      durationMs: record.durationMs,
    });
    assert.equal(headers.get('Server-Timing'), `auth;dur=${record.durationMs}`);
  }
});

test('only known messenger names reach the log before request validation', (t) => {
  const logs = t.mock.method(console, 'info', () => {});
  const response = { setHeader() {} };
  for (const provider of ['max', 'telegram', 'vk', undefined, 'private', { launchData: 'private' }]) {
    startAuthTiming(response, 'authenticateBotIdentity', 'test-request', provider)(400);
  }
  const providers = logs.mock.calls.map(call => JSON.parse(call.arguments[0]).provider);
  assert.deepEqual(providers, ['max', 'telegram', 'vk', 'unknown', 'unknown', 'unknown']);
});
