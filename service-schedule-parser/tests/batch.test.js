import assert from 'node:assert/strict';
import test from 'node:test';
import { registerHooks } from 'node:module';

// Stub the external PDF engine and network only. Use real catalog, cache and NATS handlers.
const stubs = {
  '#config': 'export default {VYATSU_SCHEDULE_INDEX_URL:"https://old.vyatsu.ru/"}',
  parse5: 'export const parse = () => globalThis.catalog',
  'pdfjs-dist/legacy/build/pdf.mjs': `
    export const OPS = {};
    export function getDocument({ standardFontDataUrl }) {
      globalThis.fontDirectory = standardFontDataUrl;
      const pages = globalThis.pages;
      return {
        promise: Promise.resolve({
          numPages: pages.length,
          getPage(number) {
            return {
              getTextContent: () => ({ items: pages[number - 1] }),
              getOperatorList: () => ({ fnArray: [], argsArray: [] }),
              cleanup() {},
            };
          },
        }),
        destroy() {},
      };
    }
  `,
};
const hooks = registerHooks({
  resolve(name, context, next) {
    return Object.hasOwn(stubs, name)
      ? { shortCircuit: true, url: 'data:text/javascript,' + encodeURIComponent(stubs[name]) }
      : next(name, context);
  },
});
const { default: operations } = await import('../operations/schedule.js');
hooks.deregister();

const schedule = {
  groupCode: 'ФИб-3301-51-00',
  sourceUrl: 'https://old.vyatsu.ru/reports/schedule/Group/26248_1_21122026_03012027.pdf',
  from: '2026-12-21', to: '2027-01-03',
};
const item = (str, x, y = 600) => ({ str, transform: [1, 0, 0, 1, x, y] });
const header = item(schedule.groupCode, 130, 780);
const page = [header, item('22.12.2026', 20), item('14:00-15:30', 70), item('Web-программирование Лекция', 150)];
const parse = async (...schedules) => (await operations.parseGroupSchedules.handler({ payload: { schedules } })).results;

test('PDF.js receives a slash-terminated font directory even on Windows', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('%PDF-test'));
  globalThis.pages = [page];
  const [result] = await parse({ ...schedule, sourceUrl: schedule.sourceUrl.replace('_1_', '_2_') });
  assert.equal(result.status, 'SUCCESS');
  assert.match(globalThis.fontDirectory, /\/pdfjs-dist\/standard_fonts\/$/);
  assert.ok(!globalThis.fontDirectory.includes('\\'));
});

test('an unreadable or partial PDF produces a per-group error and is not cached', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('%PDF-test'));
  globalThis.pages = [[header]];
  const [empty] = await parse(schedule);
  assert.equal(empty.status, 'EMPTY');
  assert.ok(empty.error);
  globalThis.pages = [page, [header]];
  const [partial] = await parse(schedule);
  assert.equal(partial.status, 'PARTIAL');
  assert.ok(partial.error);
  assert.equal(partial.lessons, undefined);
  globalThis.pages = [page];
  const [ok, bad] = await parse(schedule, { ...schedule, groupCode: 'ИВТб-1301-06-00' });
  assert.equal(ok.status, 'SUCCESS');
  assert.equal(ok.lessons[0].lessonType, 'Лекция');
  assert.equal(bad.status, 'FAILED');
  assert.match(bad.error, /identify group/);
});

test('ambiguous schedules do not hide unrelated groups or get counted twice', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('catalog'));
  function link(groupCode, href) {
    return { tagName: 'a', attrs: [{ name: 'href', value: href }], childNodes: [{ nodeName: '#text', value: groupCode }] };
  }
  globalThis.catalog = { childNodes: [
    link(schedule.groupCode, schedule.sourceUrl),
    link(schedule.groupCode, schedule.sourceUrl.replace('_1_', '_2_')),
    link('ПОДб-1701-08-00', schedule.sourceUrl.replace('26248', '26981')),
  ] };
  const list = (pageNumber) => operations.listGroupSchedules.handler({
    payload: { date: schedule.from, pageSize: 50, page: pageNumber },
  });
  const result = await list(1);
  assert.equal(result.schedules.length, 1);
  assert.deepEqual(result.ambiguousGroups, [schedule.groupCode]);
  assert.deepEqual(result.ambiguousSchedules, [{
    groupCode: schedule.groupCode, sourceUrls: [schedule.sourceUrl, schedule.sourceUrl.replace('_1_', '_2_')],
  }]);
  assert.equal(result.skippedGroups, 0);
  assert.deepEqual((await list(2)).ambiguousGroups, []);
  assert.deepEqual((await list(2)).ambiguousSchedules, []);
});
