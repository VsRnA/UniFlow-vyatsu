import assert from 'node:assert/strict';
import test from 'node:test';
import { registerHooks } from 'node:module';

const modules = {
  dayjs: 'const dayjs=()=>({tz:()=>({format:()=>"2026-12-21"})}); dayjs.extend=()=>{}; export default dayjs',
  'dayjs/plugin/utc.js': 'export default {}',
  'dayjs/plugin/timezone.js': 'export default {}',
  '#nats': 'export default {request:(...args)=>globalThis.request(...args)}',
  '#config': 'export default {APP_TIMEZONE:"Europe/Kirov"}',
  './replaceRange.js': 'export default async ({groupCode})=>globalThis.saved.push(groupCode)',
};
const hooks = registerHooks({
  resolve(name, context, next) {
    return Object.hasOwn(modules, name)
      ? { shortCircuit: true, url: 'data:text/javascript,' + encodeURIComponent(modules[name]) }
      : next(name, context);
  },
});
const { default: run } = await import('../controllers/schedule/srv/importGroupSchedules.js');
hooks.deregister();

const schedule = (groupCode) => ({ groupCode, sourceUrl: groupCode + '.pdf', from: '2026-12-21', to: '2027-01-03' });
const success = (entry) => ({
  ...entry, status: 'SUCCESS', lessons: [{ date: entry.from }], warnings: [], statistics: { parsedLessons: 1 },
});

function setup(t, names, parse) {
  globalThis.saved = [];
  const calls = [];
  t.mock.method(console, 'info', () => {});
  t.mock.method(console, 'error', () => {});
  globalThis.request = async (subject, { payload }) => {
    if (subject.endsWith('listGroupSchedules')) {
      return { schedules: names.map(schedule), nextPage: null, skippedGroups: 0 };
    }
    calls.push(payload.schedules.map(({ groupCode }) => groupCode));
    return { results: parse(payload.schedules, calls.length) };
  };
  return calls;
}

test('retries only transient groups once, other results stay isolated', async (t) => {
  const calls = setup(t, ['A', 'B', 'C', 'D', 'E'], ([a, b], attempt) => attempt === 1 ? [
    success(a), { groupCode: 'B', status: 'TIMEOUT' }, { groupCode: 'C', status: 'FAILED', retryable: true },
    { groupCode: 'D', status: 'PARTIAL' }, { groupCode: 'E', status: 'FAILED' },
  ] : [success(a), { ...b, status: 'TIMEOUT' }]);
  assert.deepEqual(await run(), { found: 5, saved: 2, failed: 3, protected: 0, noPdf: 0, ambiguous: 0, retried: 2 });
  assert.deepEqual(calls, [['A', 'B', 'C', 'D', 'E'], ['B', 'C']]);
  assert.deepEqual(globalThis.saved, ['A', 'B']);
});

test('a NATS timeout gets one second pass and can recover', async (t) => {
  const calls = setup(t, ['A'], (entries, attempt) => {
    if (attempt === 1) throw Object.assign(new Error('timeout'), { code: 'TIMEOUT' });
    return entries.map(success);
  });
  assert.equal((await run()).saved, 1);
  assert.equal(calls.length, 2);
});

test('missing status, conflicting results, wrong statistics and structural warnings prevent writes', async (t) => {
  setup(t, ['A', 'B', 'C', 'D', 'E'], ([a, b, c, d, e]) => [
    { ...success(a), status: undefined }, success(b), success(b), { ...success(c), statistics: { parsedLessons: 2 } },
    { ...success(d), warnings: [{ code: 'INCOMPLETE_DAY' }] }, { ...success(e), sourceUrl: 'other.pdf' },
  ]);
  assert.equal((await run()).failed, 5);
  assert.deepEqual(globalThis.saved, []);
});
