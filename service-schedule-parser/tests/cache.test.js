import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createDiskCache } from '#adapters/scheduleSource/vyatsu/diskCache.js';
import { parseOverrides, selectSchedules } from '#adapters/scheduleSource/vyatsu/schedule.js';
import { download } from '#adapters/scheduleSource/vyatsu/download.js';
import { metrics } from '#infrastructure/metrics.js';

const schedule = {
  sourceUrl: 'https://old.vyatsu.ru/reports/schedule/Group/26981_1_21122026_03012027.pdf',
  groupCode: 'ПОДб-1701-08-00', from: '2026-12-21', to: '2027-01-03',
};
const bytes = Buffer.from('PDF fixture');
const successful = (entry) => ({
  ...entry, status: 'SUCCESS', warnings: [], statistics: { parsedLessons: 1 }, lessons: [{ subject: 'Алгебра' }],
});

async function temporary(t) {
  const dir = await mkdtemp(join(tmpdir(), 'uniflow-parser-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

test('cache survives restarts, invalidates a changed PDF at the same URL and checks group identity', async (t) => {
  const dir = await temporary(t);
  let parses = 0;
  const parse = () => { parses += 1; return successful(schedule); };
  await createDiskCache(dir)(schedule, bytes, parse);
  const restarted = createDiskCache(dir);
  const cached = await restarted(schedule, bytes, parse);
  assert.deepEqual(cached, successful(schedule));
  assert.equal(parses, 1);
  await restarted(schedule, Buffer.from('replacement'), parse);
  assert.equal(parses, 2);
  const other = { ...schedule, groupCode: 'ПОДб-2701-08-00' };
  const entry = await restarted(other, Buffer.from('replacement'), () => successful(other));
  assert.equal(entry.groupCode, other.groupCode);
  assert.match(metrics(), /parser_disk_cache_hits_total 1/);
});

test('partial documents, corrupted entries and disk errors never replace a fresh parse', async (t) => {
  t.mock.method(console, 'warn', () => {});
  const dir = await temporary(t);
  const cache = createDiskCache(dir);
  await cache(schedule, bytes, () => ({ status: 'PARTIAL' }));
  assert.deepEqual(await readdir(dir), []);
  await cache(schedule, bytes, () => successful(schedule));
  const file = join(dir, (await readdir(dir))[0]);
  await writeFile(file, '{bad');
  let calls = 0;
  const parse = () => { calls += 1; return successful(schedule); };
  await cache(schedule, bytes, parse);
  await createDiskCache(file)(schedule, bytes, parse);
  assert.equal(calls, 2);
  await assert.rejects(cache(schedule, Buffer.from('changed'), () => { throw new Error('decode failed'); }));
});

test('pruning is scoped to cache entries', async (t) => {
  const dir = await temporary(t);
  await writeFile(join(dir, 'unrelated.json'), '{}');
  const cache = createDiskCache(dir, 1);
  for (const n of [1, 2, 3]) {
    const entry = { ...schedule, sourceUrl: schedule.sourceUrl.replace('_1_', '_' + n + '_') };
    await cache(entry, bytes, () => successful(entry));
  }
  const names = await readdir(dir);
  assert.ok(names.includes('unrelated.json'));
  assert.equal(names.length, 2);
});

test('an explicit pin can resolve only a current published tie', () => {
  const variant = { ...schedule, sourceUrl: schedule.sourceUrl.replace('_1_', '_2_') };
  const filename = variant.sourceUrl.split('/').pop();
  const pin = parseOverrides(JSON.stringify({ [schedule.groupCode]: filename }));
  const items = [schedule, variant];
  assert.deepEqual(selectSchedules(items, schedule.from, pin[schedule.groupCode]), [variant]);
  assert.deepEqual(selectSchedules(items, schedule.from, '26981_3_21122026_03012027.pdf'), items);
  assert.deepEqual(selectSchedules(items, '2027-01-04', filename), []);
  assert.deepEqual(parseOverrides(''), {});
  for (const invalid of ['null', '[]', '{}x', '{"bad":"file"}', JSON.stringify({ [schedule.groupCode]: '../' + filename })]) {
    assert.throws(() => parseOverrides(invalid));
  }
});

test('exhausted network retries are eligible for a second pass except during Retry-After', async () => {
  for (const cooldown of [false, true]) {
    let count = 0;
    const request = async () => {
      count += 1;
      return new Response('', { status: 503, headers: cooldown ? { 'Retry-After': '120' } : {} });
    };
    await assert.rejects(download(schedule.sourceUrl, 100, 1000, { request, wait: async () => {} }),
      (error) => error.retryable === !cooldown);
    assert.equal(count, cooldown ? 1 : 3);
  }
});
