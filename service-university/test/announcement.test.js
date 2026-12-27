import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import routes from '../infrastructure/nats/routes.js';

process.env.SERVICE_USER_CONTEXT_SECRET = 'test-fixture-unconnected-0000000000000000';
const { default: db } = await import('#db');
const { default: create } = await import('../controllers/announcement/create.js');

test('Published event cards survive validation, persistence and response serialization', async t => {
  const { validator } = (await routes()).find(route => route.path === 'university.announcements.v1.create');
  const card = {
    heading: 'Семинар', date: '12 января', publisher: 'ВятГУ', cover: 'seminar',
    eventDescription: 'Обсуждение проектов', sections: [],
  };
  const payload = { title: card.heading, body: 'Программа', card };
  const validate = body => validator.validateRequest({ body, headers: { 'content-type': 'application/json' } });
  assert.equal(validate(payload), undefined);
  assert.ok(validate({ ...payload, card: {} }));
  const issuedAt = Math.floor(Date.now() / 1000);
  const claims = Buffer.from(JSON.stringify({
    audience: 'uniflow-internal-services', requestId: 'test', userId: 7,
    roles: ['admin'], issuedAt, expiresAt: issuedAt + 60,
  })).toString('base64url');
  const signature = createHmac('sha256', process.env.SERVICE_USER_CONTEXT_SECRET).update(claims).digest('base64url');
  const context = { requestId: 'test', userAssertion: claims + '.' + signature };
  const save = t.mock.method(db.Announcement, 'create', async row => ({ ...row, id: 8 }));
  const result = await create({ payload, context });
  assert.deepEqual(result.card, card);
  assert.deepEqual(save.mock.calls[0].arguments[0].card, card);
  const plain = await create({ payload: { title: 'Новость', body: 'Текст' }, context });
  assert.equal(plain.card, undefined);
});
