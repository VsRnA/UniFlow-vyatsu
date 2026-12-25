import { lessonIssues, parseLessonContent, splitLessonLines } from './lesson.js';

function validateGrid(table, { from, to }, warnings) {
  const days = new Map();
  for (const cell of table.cells) {
    const previous = days.get(cell.date);
    if (previous && cell.startsAt < previous.endsAt) {
      warnings.push({ code: 'OVERLAPPING_INTERVAL', page: cell.page, date: cell.date, startsAt: cell.startsAt });
    }
    days.set(cell.date, { endsAt: cell.endsAt, count: (previous?.count ?? 0) + 1, page: cell.page });
  }
  if (table.pending?.length) warnings.push({ code: 'UNASSIGNED_CELL', page: table.pages });

  // The standard two-week VyatSU grid includes seven rows even on holidays.
  // Short or alternate layouts still use the structural checks above.
  const day = 86400000;
  const start = Date.parse(from);
  if (Date.parse(to) - start !== 13 * day) return;
  const fullDays = [...days.values()].filter(({ count }) => count === 7).length;
  if (!table.hasHeader && fullDays < 7) return;
  for (let i = 0; i < 14; i += 1) {
    const date = new Date(start + i * day).toISOString().slice(0, 10);
    const slot = days.get(date);
    if (slot?.count !== 7) {
      warnings.push({ code: 'INCOMPLETE_DAY', page: slot?.page ?? table.pages, date, actual: slot?.count ?? 0 });
    }
  }
}

export function parseTable(table, schedule) {
  const { groupCode, from, to } = schedule;
  const normalized = groupCode.replace(/\s+/gu, '').toLocaleUpperCase('ru');
  const lessons = [];
  const warnings = [...table.warnings];
  validateGrid(table, schedule, warnings);
  let previousDate = from;
  for (const { page, date, startsAt, endsAt, lines } of table.cells) {
    if (date < previousDate || date > to) throw new Error('Unordered or out-of-period timetable date');
    previousDate = date;
    const raw = lines.map((line) => line.text).join(' ').trim();
    if (!raw || raw.replace(/\s+/gu, '').toLocaleUpperCase('ru') === normalized) continue;
    const parts = splitLessonLines(lines, groupCode);
    if (!parts.length) parts.push({ text: raw, subgroup: null });
    for (const { text, subgroup } of parts) {
      const lesson = {
        date, startsAt: `${startsAt}:00`, endsAt: `${endsAt}:00`,
        ...parseLessonContent(text), subgroup,
      };
      const issues = lessonIssues(lesson);
      if (issues.length) {
        const invalid = issues.some((issue) => ['missing subject', 'group in subject', 'group in teacher'].includes(issue));
        warnings.push({ code: invalid ? 'INVALID_FIELDS' : 'CHECK_FIELDS', page, date, startsAt, issues });
      }
      lessons.push(lesson);
    }
  }
  const status = !lessons.length ? 'EMPTY'
    : warnings.some((warning) => warning.code !== 'CHECK_FIELDS') ? 'PARTIAL' : 'SUCCESS';
  return {
    ...schedule, lessons, status, warnings,
    statistics: { pages: table.pages, timeSlots: table.cells.length, parsedLessons: lessons.length },
  };
}
