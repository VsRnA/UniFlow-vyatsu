import test from 'node:test';
import assert from 'node:assert/strict';
import { appendPage, createTable } from '#adapters/scheduleSource/vyatsu/table.js';
import { parseTable } from '#adapters/scheduleSource/vyatsu/parse.js';
import { parseLessonContent, splitLessonLines } from '#adapters/scheduleSource/vyatsu/lesson.js';

const groupCode = 'ПОДб-1701-08-00';
const schedule = { groupCode, from: '2026-12-21', to: '2027-01-03' };
const item = (str, x, y = 600) => ({ str, transform: [1, 0, 0, 1, x, y] });
const date = item('21.12.26', 20, 550);
const row = (str, y) => item(str, 70, y);
const title = (str, y) => item(str, 160, y);
const lesson = (n, y) => title(groupCode + ', ' + n + ' подгруппа Физика Лекция Иванов И.И. 14-108/3', y);
const noBorders = () => [];

test('one PDF text item preserves digits in subjects and group numbers in split intervals', () => {
  const table = createTable();
  appendPage(table, [date, row('14:00-15:30 3D-моделирование'), row('15:45 −', 550),
    item('17:15 2026 год', 100, 550)], noBorders);
  const result = parseTable(table, schedule);
  assert.equal(result.status, 'SUCCESS');
  assert.deepEqual(result.lessons.map((l) => l.subject), ['3D-моделирование', '2026 год']);
});

test('damaged minutes, missing separators and partial tokens do not cause silent success', () => {
  for (const broken of ['15:4?-17:15', '1545–1715', '?:45-17:15', '15:45-17:150']) {
    const table = createTable();
    appendPage(table, [date, row('11:45-13:15'), title('Алгебра'), row('14:00-15:30', 540),
      title('Химия', 540), row(broken, 480), title('Физика', 480)], () => [630, 570, 510, 450]);
    const result = parseTable(table, schedule);
    assert.equal(result.status, 'PARTIAL', broken);
    assert.ok(result.warnings.some(({ code }) => code === 'UNPARSED_TIME'));
  }
});

test('lesson types require Unicode word boundaries and leave subject names intact', () => {
  assert.deepEqual(parseLessonContent('Селекция растений Практическое занятие Иванов И.И. 14-108/3'), {
    subject: 'Селекция растений', lessonType: 'Практическое занятие', teacher: 'Иванов И.И.', room: '14-108/3',
  });
  assert.equal(parseLessonContent('Коллекция растений Иванов И.И.').lessonType, null);
  assert.equal(parseLessonContent('Коммуникативная практика Лекция').subject, 'Коммуникативная практика');
  assert.equal(parseLessonContent('Учебная практика').lessonType, 'Практика');
});

test('retain shared lessons, even when PDF joins the next group directly to a room', () => {
  const parts = splitLessonLines([{ text: 'Химия 1-111' + groupCode + ', 02 подгруппа Физика' }], groupCode);
  assert.deepEqual(parts, [{ text: 'Химия 1-111', subgroup: null }, { text: 'Физика', subgroup: '02' }]);
});

test('a different group or a missing subject blocks publication', () => {
  for (const text of ['ПОДб-1701-08-00-01 Физика', 'ИВТб-1301-06-00 Математика', '14-108/3']) {
    const table = createTable();
    appendPage(table, [date, row('14:00-15:30'), title(text)], noBorders);
    assert.equal(parseTable(table, schedule).status, 'PARTIAL', text);
  }
});

// Reduced geometry of the two kinds of page breaks in 26981_1_21122026_03012027.pdf.
// Text, names and coordinates are synthetic. Counts follow the independent audit.
test('a 14:00 cell spans two pages with eight plus four groups, then three at 15:45', () => {
  const table = createTable();
  appendPage(table, [date, row('14:00-15:30'), ...Array.from({ length: 8 }, (_, i) => lesson(i + 1, 675 - i * 22))],
    () => [700]);
  appendPage(table, [lesson(9, 760), lesson(10, 738), lesson(11, 716), lesson(12, 694),
    row('15:45-17:15'), lesson(1, 635), lesson(5, 600), lesson(9, 565)], () => [660, 540]);
  const result = parseTable(table, schedule);
  assert.equal(result.status, 'SUCCESS');
  assert.equal(result.lessons.length, 15);
  assert.equal(result.lessons.filter((l) => l.startsAt === '14:00:00').length, 12);
  assert.ok(result.lessons.every((l) => l.date === schedule.from));
});

test('carry the first alternative forward when its time appears only on the following sheet', () => {
  const table = createTable();
  appendPage(table, [date, row('11:45-13:15'), lesson(1, 600), lesson(2, 490)], () => [650, 520]);
  assert.equal(parseTable(table, schedule).status, 'PARTIAL');
  appendPage(table, [lesson(3, 765), row('14:00-15:30'), lesson(4, 570)], () => [500]);
  const result = parseTable(table, schedule);
  assert.equal(result.status, 'SUCCESS');
  assert.deepEqual(result.lessons.map(({ startsAt, subgroup }) => [startsAt, subgroup]), [
    ['11:45:00', '1'], ['14:00:00', '2'], ['14:00:00', '3'], ['14:00:00', '4'],
  ]);
});

test('standard cover and all 98 time slots are valid, one lost row or date is not', () => {
  const table = createTable();
  appendPage(table, [title('РАСПИСАНИЕ УЧЕБНЫХ ЗАНЯТИЙ', 710), row('Интервал'), title(groupCode)], noBorders);
  const times = ['08:20-09:50', '10:00-11:30', '11:45-13:15', '14:00-15:30', '15:45-17:15', '17:20-18:50', '18:55-20:25'];
  for (let d = 0; d < 14; d += 1) {
    const day = new Date(Date.UTC(2026, 11, 21 + d)).toISOString().slice(0, 10).split('-').reverse().join('.');
    appendPage(table, [item(day, 20), ...times.map((time, i) => row(time, 600 - i * 50)),
      ...(d === 0 ? [lesson(1, 600)] : [])], noBorders);
  }
  const result = parseTable(table, schedule);
  assert.deepEqual(result.warnings, []);
  assert.equal(result.status, 'SUCCESS');
  assert.equal(result.statistics.timeSlots, 98);
  table.cells.pop();
  assert.equal(parseTable(table, schedule).status, 'PARTIAL');
  table.cells.splice(7, 7);
  assert.ok(parseTable(table, schedule).warnings.some((w) => w.date === '2026-12-22' && w.actual === 0));
});

test('split group codes preserve the leading zero of a subgroup', () => {
  const split = [{ text: 'ПОД б - 170 1-' }, { text: '08 - 00, 02 подгруппа Физика' }];
  assert.deepEqual(splitLessonLines(split, groupCode), [{ text: 'Физика', subgroup: '02' }]);
});

test('practice comments before and after the room do not leak into teacher', () => {
  for (const suffix of ['(в рамках практ. подг.) 14-108/3', '14-108/3 (в рамках практической подготовки)']) {
    const lesson = parseLessonContent('Химия Лекция Иванов И.И. ' + suffix);
    assert.equal(lesson.room, '14-108/3');
    assert.equal(lesson.teacher, 'Иванов И.И.');
  }
});

test('unassigned text between grid lines cannot pass as a complete table', () => {
  const table = createTable();
  appendPage(table, [date, row('08:20-09:50'), title('Химия'), title('Физика', 500),
    row('11:45-13:15', 400), title('Алгебра', 400)], () => [650, 550, 450, 350]);
  const result = parseTable(table, schedule);
  assert.equal(result.status, 'PARTIAL');
  assert.ok(result.warnings.some(({ code }) => code === 'UNASSIGNED_CELL'));
});
