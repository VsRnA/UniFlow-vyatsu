import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { setImmediate } from 'node:timers/promises';

for (const name of [
  'ASSISTANT_CHAT_TOKEN', 'JWT_SECRET', 'SERVICE_USER_CONTEXT_SECRET',
  'INTEGRATION_SERVICE_CONTEXT_SECRET', 'INTEGRATION_API_TOKEN', 'CLAIM_CODE_PEPPER',
  'MYSQL_HOST', 'MYSQL_USER', 'MYSQL_PASSWORD', 'MYSQL_DB',
]) process.env[name] = 'test-fixture-unconnected-0000000000000000';
process.env.NATS_HOST = 'unconnected';

const { default: db } = await import('#db');
const { default: nats } = await import('#infrastructure/nats.js');
const { openNoticeStream } = await import('#infrastructure/noticeStream.js');
const { default: notify } = await import('#services/studentNotice.js');

test('Only committed notices refresh matching streams and notify enabled bots', async (t) => {
  const broker = new EventEmitter();
  const messages = [];
  t.mock.method(nats, 'subscribe', (topic, handler) => {
    broker.on(topic, handler);
    return () => broker.off(topic, handler);
  });
  t.mock.method(nats, 'publish', async (topic, data) => {
    if (topic === 'integration.notifications.v1.deliver') messages.push(data.payload);
    else {
      assert.equal(data, null);
      broker.emit(topic);
    }
  });
  function stream(groupId, userId) {
    const res = new EventEmitter();
    const frames = [];
    res.set = (headers) => assert.match(headers['Content-Type'], /^text\/event-stream/);
    res.write = (frame) => Boolean(frames.push(frame));
    t.after(() => res.emit('close'));
    openNoticeStream(res, {
      groupId,
      userId,
    });
    return {
      res,
      frames,
    };
  }
  const first = stream(2, 7);
  const second = stream(2, 7);
  const others = [stream(3, 7), stream(2, 8)];
  t.mock.method(db.StudentNotice, 'create', async () => ({}));
  t.mock.method(db.NotificationPreference, 'findAll', async () => []);
  const channels = ['telegram', 'max'].map((provider) => ({
    provider,
    applicationId: 'app',
    externalUserId: '123',
  }));
  t.mock.method(db.ExternalIdentity, 'findAll', async ({ where }) => {
    assert.equal(where.notificationsEnabled, true);
    return channels;
  });
  let commit;
  const transaction = {
    afterCommit(fn) { commit = fn; },
  };
  await notify('reviews', {
    groupId: 2,
    userId: 7,
    body: 'private',
  }, {
    sequelizeOptions: {
      transaction,
    },
  });
  assert.equal(first.frames.length, 1);
  assert.equal(messages.length, 0);
  second.res.emit('close');
  commit();
  await setImmediate();
  assert.deepEqual(first.frames, ['data: refresh\n\n', 'data: refresh\n\n']);
  for (const other of [second, ...others]) assert.equal(other.frames.length, 1);
  assert.deepEqual(messages, channels.map((channel) => ({
    ...channel,
    category: 'reviews',
  })));
});

test('A failed bot publication does not skip other enabled messengers', async (t) => {
  const tried = [];
  t.mock.method(console, 'error', () => {});
  t.mock.method(db.StudentNotice, 'bulkCreate', async () => {});
  t.mock.method(db.NotificationPreference, 'findAll', async () => [{
    userId: 8,
  }]);
  t.mock.method(db.ExternalIdentity, 'findAll', async ({ where }) => {
    assert.deepEqual(where.userId[db.Sequelize.Op.in], [7]);
    return ['telegram', 'max'].map((provider) => ({
      provider,
      applicationId: 'app',
      externalUserId: '123',
    }));
  });
  t.mock.method(nats, 'publish', async (topic, data) => {
    if (topic !== 'integration.notifications.v1.deliver') return;
    tried.push(data.payload.provider);
    assert.equal(data.payload.category, 'deadlines');
    if (data.payload.provider === 'telegram') throw new Error('test failure');
  });
  let commit;
  const transaction = {
    afterCommit(fn) { commit = fn; },
  };
  await notify('deadlines', [7, 8].map((userId) => ({
    groupId: 2,
    userId,
    body: 'private',
  })), {
    sequelizeOptions: {
      transaction,
    },
  });
  commit();
  await setImmediate();
  assert.deepEqual(tried, ['telegram', 'max']);
});
