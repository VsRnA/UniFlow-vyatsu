import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { sessionCache, freshness } from '../src/pages/workspace/model/queryCache.ts';
import { makePreview, readPreview, writePreview, clearPreview } from '../src/pages/workspace/model/dashboardPreview.ts';

const scope = '7:3:student:2026-12-25';
const day = '2026-12-25';
const lesson = {
  id: 8, date: day, groupCode: 'G', startsAt: '08:00', endsAt: '09:30',
  subject: 'SQL', room: '12', lessonType: 'lab',
};
const dashboard = {
  day,
  schedule: [
    { ...lesson, teacher: 'Private', teacherUserId: 5, subgroup: 'Private' },
    { ...lesson, groupCode: 'other' }, { ...lesson, date: '2026-12-26' },
  ],
  summary: { courses: [{ id: 1, name: 'SQL', teacher: 'Private' }], graded: [{ myScore: 100 }] },
  avatar: 'Private',
};

test('The preview contains only whitelisted course and lesson fields', () => {
  const preview = makePreview(scope, dashboard, 'G', false);
  assert.deepEqual(preview, {
    scope, savedAt: preview.savedAt, schedule: [lesson], courses: [{ id: 1, name: 'SQL' }],
  });
  assert.deepEqual(makePreview(scope, dashboard, 'G', true).schedule, []);
});

test('Persistent cache is isolated by authenticated user, group, role and day, with separate expiries', async () => {
  const preview = makePreview(scope, dashboard, 'G', false);
  await writePreview(preview);
  assert.deepEqual((await readPreview(scope)).schedule, [lesson]);
  for (const other of ['8:3:student:' + day, '7:2:student:' + day, '7:3:teacher:' + day, '7:3:student:2026-12-26']) {
    assert.equal(await readPreview(other), undefined);
  }
  await writePreview({ ...preview, savedAt: Date.now() - freshness.schedule });
  assert.deepEqual(await readPreview(scope), { courses: preview.courses, schedule: [] });
  await writePreview({ ...preview, savedAt: Date.now() - freshness.courses });
  assert.equal(await readPreview(scope), undefined);
  await writePreview(preview);
  await clearPreview();
  assert.equal(await readPreview(scope), undefined);
});

test('Session requests deduplicate, invalidate on write, and do not cross logins', async () => {
  const cache = sessionCache();
  let requests = 0;
  const query = { queryKey: ['courses'], staleTime: freshness.courses, queryFn: async () => ++requests };
  try {
    assert.deepEqual(await Promise.all([cache.fetchQuery(query), cache.fetchQuery(query)]), [1, 1]);
    assert.equal(await cache.fetchQuery(query), 1);
    assert.equal(sessionCache().getQueryData(query.queryKey), undefined);
    await cache.invalidateQueries();
    assert.equal(await cache.fetchQuery(query), 2);
    assert.ok(freshness.materials < 300_000);
    cache.clear();
    assert.equal(cache.getQueryData(query.queryKey), undefined);
  } finally {
    cache.clear();
  }
});
