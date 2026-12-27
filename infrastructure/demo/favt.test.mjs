import test from 'node:test';
import assert from 'node:assert/strict';
import { cohort, directory, demoDaysOff } from './favt.mjs';

test('Один профиль на человека, четыре дисциплины и один староста в каждой группе', () => {
  const data = cohort('2026-12-27', false);
  assert.equal(new Set(data.people.map(p => p.email)).size, 18);
  const codes = Object.fromEntries(data.people.map((p, i) => [p.email, String(100000 + i)]));
  const { groups, teachers } = directory(data, codes);
  assert.equal(groups.length, 3);
  assert.equal(teachers.length, 6);
  assert.equal(new Set(teachers.map(t => t.subject)).size, 6);
  for (const { students, group } of groups) {
    assert.equal(students.length, 4);
    assert.equal(students.filter(p => p.role === 'leader').length, 1);
    assert.equal(teachers.filter(p => p.groups.includes(group)).length, 4);
    for (const student of students) assert.equal(student.code, codes[student.email]);
  }
  for (const teacher of teachers) {
    assert.equal(teacher.code, codes[teacher.email]);
    assert.equal(teacher.groups.length, 2);
  }
  assert.ok(directory(data, {}).teachers.every(t => t.code === null));
});

test('Год набора, семестр и изолированные группы на границах учебного года', () => {
  const fall = cohort('2026-09-01', false);
  const winter = cohort('2027-01-31', false);
  const spring = cohort('2027-02-01', true);
  assert.deepEqual(fall.groups, ['ИВТб-2501-01', 'ПИб-2401-01', 'ИВТм-2501-01']);
  assert.deepEqual(winter.groups, fall.groups);
  assert.deepEqual(spring.groups, fall.groups.map(group => group + '-ДЕМО'));
  assert.deepEqual(winter.programs.map(p => p.semester), [3, 5, 3]);
  assert.deepEqual(spring.programs.map(p => p.semester), [4, 6, 4]);
  assert.deepEqual(spring.programs.map(p => p.level), ['Бакалавриат', 'Бакалавриат', 'Магистратура']);
});

test('Sunday launch and New Year are excluded from demo lessons', () => {
  const dates = demoDaysOff('2026-12-27');
  assert.deepEqual(dates.find(item => item.day === 0), { day: 0, date: '2026-12-27' });
  assert.deepEqual(dates.find(item => item.day === 5), { day: 5, date: '2027-01-01' });
  assert.ok(!dates.some(item => item.day === 1));
});
