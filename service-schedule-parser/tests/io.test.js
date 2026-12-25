import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createDocumentCache } from '#adapters/scheduleSource/vyatsu/cache.js';
import { download } from '#adapters/scheduleSource/vyatsu/download.js';
import { parseFilenameDates, selectSchedules } from '#adapters/scheduleSource/vyatsu/schedule.js';
import { createParserServer } from '../http-test.js';

const url = 'https://old.vyatsu.ru/reports/schedule/Group/26981_1_21122026_03012027.pdf';

test('URL and filename validation are independent of transport', () => {
  assert.equal(parseFilenameDates(url).from, '2026-12-21');
  for (const invalid of ['bad', url.replace('https:', 'http:'), url.replace('21122026', '31112026'),
    url.replace('.ru/', '.ru:3000/'), url + '?foo=1']) assert.equal(parseFilenameDates(invalid), null);
});

test('competing PDFs remain ambiguous, current dates take priority', () => {
  const first = { from: '2026-12-21', to: '2027-01-03', sourceUrl: url };
  const second = { ...first, sourceUrl: url.replace('_1_', '_2_') };
  const next = { from: '2027-01-04', to: '2027-01-17' };
  const list = [next, first, second];
  assert.deepEqual(selectSchedules(list, first.to), [first, second]);
  assert.deepEqual(selectSchedules(list, next.from), [next]);
  assert.deepEqual(selectSchedules(list, '2027-01-18'), []);
});

test('cache coalesces requests, expires, evicts and ignores failed or partial parses', async () => {
  let now = 0;
  let calls = 0;
  const cached = createDocumentCache({ limit: 1, ttl: 10, now: () => now });
  const load = () => ({ status: 'SUCCESS', id: ++calls });
  await Promise.all([cached('A', load), cached('A', load)]);
  assert.equal(calls, 1);
  now = 10;
  await cached('A', load);
  await cached('B', load);
  await cached('A', load);
  assert.equal(calls, 4);
  await assert.rejects(cached('X', () => { throw new Error('test'); }));
  await cached('X', () => ({ status: 'PARTIAL' }));
  assert.equal((await cached('X', load)).id, 5);
});

test('retry temporary errors with Retry-After, stop after three attempts', async () => {
  const delays = [];
  const wait = async (ms) => delays.push(ms);
  const responses = [new Response('', { status: 429, headers: { 'Retry-After': '3' } }),
    new Response('', { status: 503 }), new Response('ok')];
  const bytes = await download(url, 20, 1000, { request: async () => responses.shift(), wait });
  assert.equal(new TextDecoder().decode(bytes), 'ok');
  assert.deepEqual(delays, [3000, 2000]);
  let attempts = 0;
  await assert.rejects(download(url, 20, 1000, { wait, request: async () => {
    attempts += 1;
    throw new DOMException('timeout', 'TimeoutError');
  } }));
  assert.equal(attempts, 3);
});

test('permanent errors and oversized responses fail immediately', async () => {
  for (const response of [new Response('', { status: 404 }), new Response('large'),
    new Response('a', { headers: { 'content-length': '100' } })]) {
    let calls = 0;
    await assert.rejects(download(url, 2, 1000, { request: async () => { calls += 1; return response; } }));
    assert.equal(calls, 1);
  }
});

test('HTTP filters inclusive dates after parsing the full PDF', async (t) => {
  const server = createParserServer({ parseGroupSchedule: async (schedule) => {
    assert.equal(schedule.to, '2027-01-03');
    return { ...schedule, lessons: ['2026-12-21', '2026-12-27', '2026-12-28'].map((date) => ({ date })) };
  } });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const request = (range) => fetch(base + '/parse?url=' + url + '&groupCode=ПОДб-1701-08-00&' + range);
  const first = await (await request('from=2026-12-21&to=2026-12-27')).json();
  assert.equal(first.count, 2);
  assert.deepEqual(first.lessons.map((x) => x.date), ['2026-12-21', '2026-12-27']);
  assert.equal((await (await request('')).json()).count, 3);
  assert.equal((await (await request('from=2026-12-22&to=2026-12-22')).json()).count, 0);
  for (const invalid of ['from=2026-12-28&to=2026-12-27', 'to=2026-12-32', 'from=2026-12-20']) {
    assert.equal((await request(invalid)).status, 400);
  }
  assert.match(await (await fetch(base + '/metrics')).text(), /parser_documents_total/);
});
