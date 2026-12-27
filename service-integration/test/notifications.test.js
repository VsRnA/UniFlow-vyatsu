import test from 'node:test';
import assert from 'node:assert/strict';
import https from 'node:https';
import { syncBuiltinESMExports } from 'node:module';
import { Readable } from 'node:stream';

test('MAX receives every category as a generic message, only for the configured application', async t => {
  const calls = [];
  const stub = t.mock.method(https, 'request', (url, options, resolve) => ({
    on() {},
    setTimeout() {},
    end(body) {
      calls.push({ url, method: options.method, body: JSON.parse(body) });
      resolve(Object.assign(Readable.from(['{}']), { statusCode: 200 }));
    },
  }));
  syncBuiltinESMExports();
  t.after(() => {
    stub.mock.restore();
    syncBuiltinESMExports();
  });
  const { default: config } = await import('#config');
  config.MAX_APPLICATION_ID = 'fixture';
  config.MAX_BOT_TOKEN = 'fixture-token';
  const { default: operations } = await import('../operations/notifications.js');
  const deliver = operations.deliverStudentNotification.handler;
  const recipient = { provider: 'max', applicationId: 'fixture', externalUserId: '123' };
  const categories = ['schedule', 'tasks', 'deadlines', 'reviews', 'announcements', 'support', 'events'];
  for (const category of categories) await deliver({ payload: { ...recipient, category } });
  await deliver({ payload: { ...recipient, applicationId: 'other', category: 'tasks' } });
  assert.equal(calls.length, categories.length);
  assert.equal(new Set(calls.map(call => call.body.text)).size, categories.length);
  for (const { url, method, body } of calls) {
    assert.equal(method, 'POST');
    assert.equal(new URL(url).searchParams.get('user_id'), '123');
    assert.deepEqual(Object.keys(body), ['text']);
    assert.match(body.text, /Откройте UniFlow/);
    assert.doesNotMatch(body.text, /undefined/);
  }
});
