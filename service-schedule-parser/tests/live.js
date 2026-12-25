// Explicit opt-in. Compares the published PDFs with the audit from 25 December 2026.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseGroupSchedule } from '#adapters/scheduleSource/vyatsu/index.js';
import { readTable } from '#adapters/scheduleSource/vyatsu/pdf.js';
import { parseTable } from '#adapters/scheduleSource/vyatsu/parse.js';
import loadRoutes from '#infrastructure/nats/routes.js';
import cases from './audit-2026-12-25.json' with { type: 'json' };

const routes = await loadRoutes();
const route = routes.find(({ operationId }) => operationId === 'parseGroupSchedules');
const quick = new Set(['ФИб-3301-51-00', 'ПОДб-1701-08-00', 'ПОДб-4701-08-00', 'ПОДб-2701-08-00']);
const full = process.argv.includes('--full');
const fixtures = process.env.SCHEDULE_FIXTURES_DIR;
const selected = cases.filter(({ groupCode }) => full || quick.has(groupCode));
assert.equal(selected.length, full ? 65 : 4);
for (const { groupCode, file, expected, slots } of selected) {
  test(groupCode, async () => {
    const schedule = {
      groupCode, from: '2026-12-21', to: '2027-01-03',
      sourceUrl: `https://old.vyatsu.ru/reports/schedule/Group/${file}`,
    };
    const result = fixtures
      ? parseTable(await readTable(new Uint8Array(await readFile(join(fixtures, file))), groupCode), schedule)
      : await parseGroupSchedule(schedule);
    const mismatches = [];
    for (const [date, time, count] of slots) {
      const actual = result.lessons.filter((lesson) => lesson.date === date && lesson.startsAt.startsWith(time)
        && (groupCode !== 'ФИб-3301-51-00' || /web/iu.test(lesson.subject))).length;
      if (count !== actual) mismatches.push({ date, time, expected: count, actual });
    }
    assert.deepEqual({ status: result.status, total: result.lessons.length, mismatches },
      { status: 'SUCCESS', total: expected, mismatches: [] });
    assert.equal(result.statistics.timeSlots, 98);
    assert.ok(route.validateResponse({ results: [result] }), JSON.stringify(route.validateResponse.errors));
  });
}
