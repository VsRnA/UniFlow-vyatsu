import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { importMetrics, startScheduleMetrics, trackImport } from '#infrastructure/scheduleMetrics.js';

test('report last run, distinguish an aborted import and clear stale counts', async () => {
  const result = await trackImport(async () => {
    assert.match(importMetrics(), /schedule_import_active 1\n/);
    return { noPdf: 12, saved: 15, failed: 1 };
  });
  assert.equal(result.saved, 15);
  assert.match(importMetrics(), /schedule_import_no_pdf 12\n/);
  assert.match(importMetrics(), /schedule_import_saved 15\n/);
  assert.match(importMetrics(), /schedule_import_completed 1\n/);
  await assert.rejects(trackImport(async () => { throw new Error('catalog'); }));
  assert.match(importMetrics(), /schedule_import_completed 0\n/);
  assert.match(importMetrics(), /schedule_import_active 0\n/);
  assert.doesNotMatch(importMetrics(), /schedule_import_saved/);
});

test('metrics are opt-in and served only for GET /metrics', async (t) => {
  assert.equal(startScheduleMetrics(), undefined);
  const server = startScheduleMetrics(0);
  await once(server, 'listening');
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const response = await fetch(base + '/metrics');
  assert.match(response.headers.get('content-type'), /text\/plain/);
  assert.equal(await response.text(), importMetrics());
  assert.equal((await fetch(base + '/')).status, 404);
  assert.equal((await fetch(base + '/metrics', { method: 'POST' })).status, 404);
});
