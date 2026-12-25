import test from 'node:test';
import assert from 'node:assert/strict';
import { shiftDay, universityTime, weekOf } from '../src/pages/workspace/model/calendar.ts';

test('Кировская полночь не зависит от часового пояса устройства', () => {
  assert.deepEqual(universityTime(new Date('2026-12-31T21:00:00Z')), { day: '2027-01-01', time: '00:00:00' });
});

test('Неделя начинается в понедельник и включает воскресенье', () => {
  const range = { from: '2026-12-28', to: '2027-01-03' };
  assert.deepEqual(weekOf(range.from), range);
  assert.deepEqual(weekOf(range.to), range);
  assert.equal(shiftDay('2028-03-01', -1), '2028-02-29');
});
