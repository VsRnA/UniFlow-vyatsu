import test from 'node:test';
import assert from 'node:assert/strict';
import { appendPage, createTable } from '#adapters/scheduleSource/vyatsu/table.js';
import { parseTable } from '#adapters/scheduleSource/vyatsu/parse.js';
import { parseLessonContent } from '#adapters/scheduleSource/vyatsu/lesson.js';

const schedule = { groupCode: 'ФИб-3301-51-00', from: '2026-12-21', to: '2027-01-03' };
const item = (str, x, y = 600) => ({ str, transform: [1, 0, 0, 1, x, y] });
const label = item('22.12.2026', 20, 565);
const time = item('14:00–15:30', 70);
const noBorders = () => [];

test('a PDF item may carry both a one-digit hour and the first word of the title', () => {
  const table = createTable();
  appendPage(table, [label, item('8:20 - 9:50 Web-программирование', 70)], noBorders);
  const [lesson] = parseTable(table, schedule).lessons;
  assert.equal(lesson.startsAt, '08:20:00');
  assert.equal(lesson.subject, 'Web-программирование');
});

test('an unreadable time next to other valid rows marks a partial document', () => {
  const table = createTable();
  appendPage(table, [label, time, item('Физика', 160), item('15:45-??', 70, 510)], noBorders);
  assert.equal(parseTable(table, schedule).status, 'PARTIAL');
});

test('time column survives adjacent dates, Latin titles and numeric subjects', () => {
  const table = createTable();
  appendPage(table, [
    item('22.12.2026', 20), time, item('Web-программирование Лекция Иванов И.И. 14-108/3', 160),
    item('15:45', 70, 550), item('—', 95, 550), item('17:15', 108, 550), item('3D-моделирование', 160, 550),
  ], noBorders);
  const { status, lessons } = parseTable(table, schedule);
  assert.equal(status, 'SUCCESS');
  assert.deepEqual(lessons.map((entry) => entry.subject), ['Web-программирование', '3D-моделирование']);
  assert.deepEqual(lessons[0], {
    date: '2026-12-22', startsAt: '14:00:00', endsAt: '15:30:00',
    subject: 'Web-программирование', lessonType: 'Лекция', teacher: 'Иванов И.И.', room: '14-108/3', subgroup: null,
  });
});

test('missing first date on next page continues same day and does not consume tomorrow’s label', () => {
  const table = createTable();
  appendPage(table, [label, time, item('Математика', 160)], noBorders);
  appendPage(table, [
    item('15:45-17:15', 70), item('Физика', 160),
    item('23.12.2026', 20, 500), item('08:20-09:50', 70, 500), item('Химия', 160, 500),
  ], noBorders);
  const { lessons } = parseTable(table, schedule);
  assert.deepEqual(lessons.map((lesson) => lesson.date), ['2026-12-22', '2026-12-22', '2026-12-23']);
});

test('continuation between rules joins the open cell, not a header or next interval', () => {
  const table = createTable();
  appendPage(table, [label, time, item('Физика Лекция', 160)], () => [620]);
  appendPage(table, [
    item('Заголовок', 150, 750), item('Иванов И.И. 9-115,', 150, 650),
    item('15:45-17:15', 70), item('Химия', 150),
  ], () => [680, 625, 575]);
  const result = parseTable(table, schedule);
  assert.equal(result.lessons[0].teacher, 'Иванов И.И.');
  assert.equal(result.lessons[0].room, '9-115');
  assert.equal(result.lessons[1].subject, 'Химия');
});

test('same time slot keeps separate subgroups', () => {
  const table = createTable();
  const group = schedule.groupCode;
  appendPage(table, [label, time, item(group + ' 1 подгруппа Физика ' + group + ' 2 подгруппа Химия', 170)], noBorders);
  assert.deepEqual(parseTable(table, schedule).lessons.map((entry) => entry.subgroup), ['1', '2']);
});

test('unreadable pages cannot produce SUCCESS', () => {
  const table = createTable();
  appendPage(table, [label, item('Нераспознанная таблица', 180)], noBorders);
  assert.equal(parseTable(table, schedule).status, 'EMPTY');
  appendPage(table, [label, time, item('Математика', 160)], noBorders);
  assert.equal(parseTable(table, schedule).status, 'PARTIAL');
});

test('a date inferred after a time reset is flagged for review', () => {
  const table = createTable();
  appendPage(table, [label, time, item('Химия', 180)], noBorders);
  appendPage(table, [item('08:20-09:50', 70), item('Математика', 180)], noBorders);
  assert.equal(parseTable(table, schedule).status, 'PARTIAL');
});

test('invalid calendar dates, reversed intervals and dates outside the PDF are rejected', () => {
  assert.throws(() => appendPage(createTable(), [item('31.02.2026', 20), time], noBorders));
  assert.throws(() => appendPage(createTable(), [label, item('14:00-10:00', 70)], noBorders));
  const table = createTable();
  appendPage(table, [item('04.01.2027', 20), time], noBorders);
  assert.throws(() => parseTable(table, schedule));
});

test('punctuation and practice notes are not part of the teacher name', () => {
  const parsed = parseLessonContent('Химия Лекция Иванов И.И. (в рамках практической подготовки) 13-001.');
  assert.equal(parsed.teacher, 'Иванов И.И.');
  assert.equal(parsed.room, '13-001');
});
