import test from 'node:test';
import assert from 'node:assert/strict';
import { academicTerm, examRange } from '../src/pages/workspace/model/terms.ts';

test('Январская сессия относится к осени, февраль открывает весенний семестр', () => {
  for (const date of ['2026-09-01', '2027-01-31']) assert.equal(academicTerm(date), '2026-1');
  for (const date of ['2027-02-01', '2027-08-31']) assert.equal(academicTerm(date), '2026-2');
  assert.deepEqual(examRange('2026-1'), { from: '2026-09-01', to: '2027-01-31' });
  assert.deepEqual(examRange('2026-2'), { from: '2027-02-01', to: '2027-08-31' });
});
