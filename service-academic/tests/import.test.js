import assert from 'node:assert/strict';
import test from 'node:test';
import { registerHooks } from 'node:module';
import serialize from '#services/serializeSchedules.js';

// Exercise the real replaceRange service without a PostgreSQL connection.
const mocks = {
  sequelize: 'export const Transaction = { ISOLATION_LEVELS: { SERIALIZABLE: "serializable" } }',
  '#db': 'export const sequelize = { transaction: (_, fn) => fn({ LOCK: { UPDATE: 1 } }) }',
  '#repositories': `
    export const rSchedules = {
      list: () => globalThis.existing,
      deleteRange: () => { globalThis.deletes += 1; },
      bulkCreate: (records) => records,
    };
    export const rAttendanceSessions = { listForSchedules: () => globalThis.sessions };
  `,
};

const hooks = registerHooks({
  resolve(name, context, next) {
    return Object.hasOwn(mocks, name)
      ? { shortCircuit: true, url: 'data:text/javascript,' + encodeURIComponent(mocks[name]) }
      : next(name, context);
  },
});
const { default: replace } = await import('../controllers/schedule/srv/replaceRange.js');
hooks.deregister();

const range = { groupCode: 'ФИб-3301-51-00', from: '2026-12-21', to: '2027-01-03' };
const lesson = {
  date: range.from, startsAt: '08:20:00', endsAt: '09:50:00', subject: 'Алгебра', lessonType: 'Лекция',
};
test.beforeEach(() => {
  globalThis.existing = [{ id: 1 }, { id: 2 }];
  globalThis.deletes = 0;
  globalThis.sessions = [];
});

test('reject empty automatic imports and drops of at least 50% before deleting any row', async () => {
  for (const lessons of [[], [lesson]]) {
    await assert.rejects(replace({ ...range, lessons, fromParser: true }), { code: 'ERR_VALIDATION' });
  }
  assert.equal(globalThis.deletes, 0);
});

test('manual clearing still works when no attendance sessions exist', async () => {
  assert.deepEqual(await replace({ ...range, lessons: [] }), []);
  assert.equal(globalThis.deletes, 1);
});

test('legacy source protection and journal protection survive replacement', async () => {
  globalThis.existing = [{ id: 1, sourceId: 'vyatsu' }];
  assert.equal(await replace({ ...range, lessons: [lesson], fromParser: true }), null);
  globalThis.sessions = [{ scheduleId: 1 }];
  await assert.rejects(replace({ ...range, lessons: [] }), { code: 'ERR_VALIDATION' });
  assert.equal(globalThis.deletes, 0);
});

test('a valid replacement preserves lessonType through serialization', async () => {
  globalThis.existing = [];
  const saved = await replace({ ...range, lessons: [lesson], fromParser: true });
  assert.equal(saved[0].lessonType, 'Лекция');
  assert.equal(serialize([{ toJSON: () => lesson }])[0].lessonType, 'Лекция');
  assert.equal(globalThis.deletes, 1);
});

test('small losses including one of several alternatives are blocked only on automatic import', async () => {
  const second = { ...lesson, subject: 'Химия', startsAt: '10:00:00', endsAt: '11:30:00' };
  const incoming = [lesson, second];
  for (const extra of [{ ...second, subject: 'Физика' }, { ...lesson, date: '2026-12-22' }]) {
    globalThis.existing = [...incoming, extra];
    await assert.rejects(replace({ ...range, lessons: incoming, fromParser: true }), { code: 'ERR_VALIDATION' });
  }
  assert.equal(globalThis.deletes, 0);
  assert.equal((await replace({ ...range, lessons: incoming })).length, 2);
});

test('same data in a different order keeps IDs, changed rooms and multiplicity remain significant', async () => {
  const other = { ...lesson, room: '15-102' };
  globalThis.existing = [{ id: 1, ...lesson }, { id: 2, ...other }];
  const saved = await replace({ ...range, lessons: [other, lesson], fromParser: true });
  assert.deepEqual(saved.map(({ id }) => id), [1, 2]);
  assert.equal(globalThis.deletes, 0);
  await replace({ ...range, lessons: [lesson, lesson], fromParser: true });
  assert.equal(globalThis.deletes, 1);
});
