import assert from 'node:assert/strict';
import test from 'node:test';
import { examSchedule } from '../src/pages/workspace/model/exams.ts';

const today = '2026-12-27';
const time = '10:00:00';
const finished = { subject: 'Сети', date: today, startsAt: '08:20:00', endsAt: time };
const ongoing = { subject: 'Базы данных', date: today, startsAt: '09:30:00', endsAt: '11:00:00' };
const earlier = { ...finished, date: '2026-12-25' };
const later = { ...finished, date: '2027-01-04' };
const exams = [later, earlier, ongoing, finished];

test('exam schedule orders each section and uses the end time on the current day', () => {
  const result = examSchedule(exams, today, time, { subject: '', status: '' });
  assert.deepEqual(result.futureExams, [ongoing, later]);
  assert.deepEqual(result.completedExams, [finished, earlier]);
  assert.equal(result.nextExam, ongoing);
});

test('exam filters update the nearest exam and both sections together', () => {
  const result = examSchedule(exams, today, time, { subject: 'Сети', status: 'upcoming' });
  assert.deepEqual(result.futureExams, [later]);
  assert.deepEqual(result.completedExams, []);
  assert.equal(result.nextExam, later);
});

test('past exam filter removes the preparation card even when no subjects match', () => {
  for (const subject of ['', 'Базы данных']) {
    const result = examSchedule(exams, today, time, { subject, status: 'past' });
    assert.deepEqual(result.completedExams, subject ? [] : [finished, earlier]);
    assert.deepEqual(result.futureExams, []);
    assert.equal(result.nextExam, undefined);
  }
});
