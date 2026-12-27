import test from 'node:test';
import assert from 'node:assert/strict';

process.env.SERVICE_USER_CONTEXT_SECRET = 'test-fixture-unconnected-0000000000000000';
const { default: db, sequelize } = await import('#db');
const { default: nats } = await import('#infrastructure/nats.js');
const { default: apply } = await import('#services/applyScheduleRange.js');
const { roomNotice } = await import('#services/scheduleNotice.js');

const lesson = {
  id: 1, date: '2027-01-11', groupCode: 'G', startsAt: '08:20:00', endsAt: '09:50:00',
  subject: 'Алгоритмы', room: '304', subgroup: '1',
};

test('Schedule replacement ignores ID churn, notifies after commit and handles cancellation', async t => {
  let committed = false;
  t.mock.method(sequelize, 'transaction', async (options, run) => {
    committed = false;
    const result = await run({ LOCK: { UPDATE: 'UPDATE' } });
    committed = true;
    return result;
  });
  t.mock.method(db.Schedule, 'findAll', async () => [lesson]);
  t.mock.method(db.AttendanceSession, 'findAll', async () => []);
  t.mock.method(db.Schedule, 'destroy', async () => 1);
  t.mock.method(db.Schedule, 'bulkCreate', async rows => rows);
  const sent = [];
  t.mock.method(nats, 'request', async (topic, { payload }) => sent.push({ topic, payload, committed }));
  const range = { groupCode: 'G', from: lesson.date, to: lesson.date };
  await apply({ ...range, lessons: [{ ...lesson, id: 5 }] });
  assert.equal(sent.length, 0);
  await apply({ ...range, lessons: [{ ...lesson, room: '305' }] });
  await apply({ ...range, lessons: [] });
  assert.equal(sent.length, 2);
  assert.ok(sent.every(row => row.committed && row.topic === 'backend.notices.v1.schedule' && row.payload.groupCode === 'G'));
});

test('Room changes include time, subgroup and the teacher to exclude', async t => {
  const send = t.mock.method(nats, 'request', async () => {});
  await roomNotice(lesson, '312', 9);
  const { payload } = send.mock.calls[0].arguments[1];
  assert.equal(payload.subgroup, '1');
  assert.equal(payload.actorId, 9);
  assert.match(payload.body, /Алгоритмы.*08:20.*312/);
});
