import { parse } from 'parse5';
import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { fileURLToPath } from 'node:url';
import config from '#config';

const GROUP_CODE_PATTERN = /[\p{L}]{1,12}-\d{4}-\d{2}-\d{2}(?:-\d{2})?/gu;
const PDF_PATH_PATTERN = /^\/reports\/schedule\/Group\/(\d+)_(\d+)_(\d{8})_(\d{8})\.pdf$/;
const MAX_PDF_SIZE = 15 * 1024 * 1024;
const PAGE_CACHE_TTL = 30 * 60 * 1000;

let cachedCatalog;
let catalogExpiresAt = 0;

function parseFilenameDates(url) {
  const parsedUrl = new URL(url);
  if (parsedUrl.hostname !== 'old.vyatsu.ru') return null;

  const match = parsedUrl.pathname.match(PDF_PATH_PATTERN);
  if (!match) return null;

  const [, sourceGroupId, groupNumber, fromValue, toValue] = match;
  const from = `${fromValue.slice(4, 8)}-${fromValue.slice(2, 4)}-${fromValue.slice(0, 2)}`;
  const to = `${toValue.slice(4, 8)}-${toValue.slice(2, 4)}-${toValue.slice(0, 2)}`;
  if (from > to) return null;

  return { from, to, sourceGroupId, groupNumber };
}

function extractGroupCode(element) {
  let current = element;

  for (let depth = 0; current && depth < 10; depth += 1) {
    const matches = [...new Set(getTextContent(current).match(GROUP_CODE_PATTERN) || [])];
    if (matches.length === 1) return matches[0];
    current = current.parentNode;
  }

  return null;
}

function getTextContent(root) {
  const text = [];
  const nodes = [root];

  while (nodes.length) {
    const node = nodes.pop();
    if (node.nodeName === '#text') {
      text.push(node.value);
      continue;
    }
    if (node.childNodes) nodes.push(...node.childNodes);
  }

  return text.join(' ');
}

function findScheduleLinks(root) {
  const links = [];
  const nodes = [root];

  while (nodes.length) {
    const node = nodes.pop();
    if (node.tagName === 'a') {
      const href = node.attrs.find((attribute) => attribute.name === 'href')?.value;
      if (href?.includes('/reports/schedule/Group/')) links.push(node);
    }
    if (node.childNodes) nodes.push(...node.childNodes);
  }

  return links;
}

async function fetchScheduleIndex() {
  const response = await fetch(config.VYATSU_SCHEDULE_INDEX_URL, {
    headers: { 'user-agent': 'UniFlow-Schedule-Parser/1.0' },
    signal: AbortSignal.timeout(20000),
    redirect: 'error',
  });
  if (!response.ok) throw new Error(`VyatSU schedule page returned HTTP ${response.status}`);

  const htmlBytes = await readResponseBytes(response, 10 * 1024 * 1024);
  const html = new TextDecoder().decode(htmlBytes);
  const document = parse(html);
  const catalog = new Map();

  for (const element of findScheduleLinks(document)) {
    const href = element.attrs.find((attribute) => attribute.name === 'href')?.value;
    const sourceUrl = new URL(href, config.VYATSU_SCHEDULE_INDEX_URL).toString();
    const dates = parseFilenameDates(sourceUrl);
    if (!dates) continue;

    const groupCode = extractGroupCode(element);
    if (!groupCode) continue;

    const schedules = catalog.get(groupCode) || [];
    if (!schedules.some((schedule) => schedule.sourceUrl === sourceUrl)) {
      schedules.push({ groupCode, sourceUrl, from: dates.from, to: dates.to });
      catalog.set(groupCode, schedules);
    }
  }

  if (!catalog.size) throw new Error('No group schedule links were found on the VyatSU page');
  return catalog;
}

async function getScheduleCatalog() {
  if (cachedCatalog && Date.now() < catalogExpiresAt) return cachedCatalog;

  const request = fetchScheduleIndex();
  cachedCatalog = request;
  catalogExpiresAt = Date.now() + PAGE_CACHE_TTL;
  try {
    return await request;
  } catch (error) {
    cachedCatalog = undefined;
    catalogExpiresAt = 0;
    throw error;
  }
}

function selectSchedule(schedules, date) {
  const current = schedules
    .filter((schedule) => schedule.from <= date && schedule.to >= date)
    .sort((left, right) => right.from.localeCompare(left.from));
  if (current.length) return current[0];

  return schedules
    .filter((schedule) => schedule.from > date)
    .sort((left, right) => left.from.localeCompare(right.from))[0];
}

export async function listGroupSchedules({ date, page, pageSize }) {
  const catalog = await getScheduleCatalog();
  const groups = [...catalog.entries()]
    .map(([groupCode, schedules]) => selectSchedule(schedules, date))
    .filter(Boolean)
    .sort((left, right) => left.groupCode.localeCompare(right.groupCode, 'ru'));
  const offset = (page - 1) * pageSize;
  const schedules = groups.slice(offset, offset + pageSize);

  return {
    schedules,
    nextPage: offset + schedules.length < groups.length ? page + 1 : null,
    skippedGroups: page === 1 ? catalog.size - groups.length : 0,
  };
}

function groupItemsByLine(items) {
  const sortedItems = items
    .filter((item) => item.str.trim())
    .map((item) => ({
      text: item.str.trim(),
      x: item.transform[4],
      y: item.transform[5],
    }))
    .sort((left, right) => right.y - left.y || left.x - right.x);
  const lines = [];

  for (const item of sortedItems) {
    const line = lines.find((candidate) => Math.abs(candidate.y - item.y) <= 1.5);
    if (line) {
      line.items.push(item);
      line.y = line.items.reduce((sum, current) => sum + current.y, 0) / line.items.length;
      line.x = Math.min(line.x, item.x);
      continue;
    }
    lines.push({ y: item.y, x: item.x, items: [item] });
  }

  lines.forEach((line) => {
    line.items.sort((left, right) => left.x - right.x);
    line.text = line.items.map((item) => item.text).join(' ').replace(/\s+/gu, ' ').trim();
  });
  return lines.sort((left, right) => right.y - left.y);
}

function normalizeTime(value) {
  return value.replace(/[–—]/gu, '-').replace(/\s+/gu, '');
}

function getTimeRows(lines) {
  const rows = [];
  for (const line of lines) {
    const match = normalizeTime(line.text).match(/\b([0-2]\d:[0-5]\d)-([0-2]\d:[0-5]\d)\b/u);
    if (!match) continue;
    if (rows.some((row) => Math.abs(row.y - line.y) <= 2)) continue;

    const timeItem = line.items.find((item) => normalizeTime(item.text).includes(match[1]));
    rows.push({ y: line.y, x: timeItem?.x ?? line.x, startsAt: match[1], endsAt: match[2] });
  }
  return rows.sort((left, right) => right.y - left.y);
}

function parseDate(value) {
  const match = value.match(/\b(\d{1,2})\.(\d{1,2})\.(\d{2,4})\b/u);
  if (!match) return null;

  const [, day, month, rawYear] = match;
  const year = rawYear.length === 2 ? `20${rawYear}` : rawYear;
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

function nextDate(date) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + 1);
  return value.toISOString().slice(0, 10);
}

async function readResponseBytes(response, maxSize) {
  if (!response.body) throw new Error('VyatSU response has no content');

  const reader = response.body.getReader();
  const chunks = [];
  let totalSize = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalSize += value.length;
      if (totalSize > maxSize) {
        await reader.cancel();
        throw new Error(`VyatSU response exceeds the ${Math.floor(maxSize / 1024 / 1024)} MB limit`);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalSize);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}

// Horizontal rules crossing the time column delimit even very tall elective cells.
function getTimeBorders(operators, timeX) {
  const borders = [];
  operators.fnArray.forEach((op, index) => {
    if (op !== OPS.constructPath) return;
    const box = operators.argsArray[index][2];
    if (!box) return;
    const [left, bottom, right, top] = box;
    if (top - bottom <= 2 && left <= timeX + 10 && right >= timeX + 30) {
      borders.push((top + bottom) / 2);
    }
  });
  return borders.sort((a, b) => b - a);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
}

export function splitLessonLines(lines, groupCode) {
  const text = lines.map((line) => line.text).join(' ').replace(/\s+/gu, ' ').trim();
  const pattern = new RegExp(
    `(?:^|\\s)${escapeRegExp(groupCode)}(?:\\s*,?\\s*(\\d{1,2})\\s*подгруппа)?\\s+`,
    'giu',
  );
  const starts = [...text.matchAll(pattern)];
  return starts.map((match, index) => ({
    text: text.slice(match.index + match[0].length, starts[index + 1]?.index).trim(),
    subgroup: match[1] || null,
  })).filter((block) => block.text);
}

function getLessonsForPage(items, operators, previousDay, groupCode) {
  const timeRows = getTimeRows(groupItemsByLine(items));
  if (!timeRows.length) return { lessons: [], lastDay: previousDay };

  const timeX = Math.min(...timeRows.map((row) => row.x));
  const borders = getTimeBorders(operators, timeX);
  const dates = items.filter((item) => item.transform[4] < timeX)
    .sort((a, b) => b.transform[5] - a.transform[5])
    .map((item) => parseDate(item.str)).filter(Boolean);
  const content = groupItemsByLine(items.filter((item) => item.transform[4] >= timeX + 20));
  const lessons = [];
  let dayIndex = -1;
  let date = previousDay;

  for (const [rowIndex, row] of timeRows.entries()) {
    const previousRow = timeRows[rowIndex - 1];
    const nextRow = timeRows[rowIndex + 1];
    // Vertical date labels are anchored near the bottom of their day.
    if (!previousRow || row.startsAt <= previousRow.startsAt) {
      dayIndex += 1;
      date = dates[dayIndex] || (date && nextDate(date));
      if (!date) throw new Error('Could not read a date for a timetable day');
    }

    const topBoundary = borders.findLast((y) => y > row.y && (!previousRow || y < previousRow.y))
      ?? (previousRow ? (previousRow.y + row.y) / 2 : row.y + 20);
    const bottomBoundary = borders.find((y) => y < row.y && (!nextRow || y > nextRow.y))
      ?? (nextRow ? (nextRow.y + row.y) / 2 : row.y - 20);
    const contentLines = content.filter((line) => line.y <= topBoundary && line.y > bottomBoundary);

    const normalizedGroupCode = groupCode.replace(/\s+/gu, '').toLocaleUpperCase('ru');
    const slotText = contentLines.map((line) => line.text).join(' ');
    if (!slotText || slotText.replace(/\s+/gu, '').toLocaleUpperCase('ru') === normalizedGroupCode) continue;

    const splitLessons = splitLessonLines(contentLines, groupCode);
    const records = splitLessons.length
      ? splitLessons
      : [{ text: slotText, subgroup: null }];

    records.forEach((record) => lessons.push({
      date,
      startsAt: `${row.startsAt}:00`,
      endsAt: `${row.endsAt}:00`,
      ...parseLessonContent(record.text),
      subgroup: record.subgroup,
    }));
  }

  return { lessons, lastDay: date };
}

const ROOM = /(?:^|\s)(\d{1,2}[-–]\d{2,4}[\p{L}]?|ауд\.?\s*\d+[\p{L}\d-]*)(?=\s|$)/iu;
const ROOM_SUFFIX = new RegExp(ROOM.source + '$', 'iu');
const NAME = /(?:^|\s)(\p{Lu}[\p{L}-]+\s+\p{Lu}\.\s*\p{Lu}\.)/u;
const NAME_SUFFIX = new RegExp(NAME.source + '$', 'u');

export function parseLessonContent(value) {
  const lessonTypes = [
    'Практическое занятие',
    'Лабораторное занятие',
    'Лабораторная работа',
    'Лекционное занятие',
    'Семинарское занятие',
    'Практика',
    'Семинар',
    'Лекция',
    'Консультация',
    'Экзамен',
    'Зачёт',
    'Зачет',
  ];
  const normalized = value.replace(/\s+/gu, ' ').trim().replace(/_+$/u, '').trim();
  const online = normalized.match(/#%\$(https:\/\/my\.mts-link\.ru\/[^\s#]+)#%\$$/iu);
  const roomMatch = online && online[1].length <= 128 ? online : normalized.match(ROOM_SUFFIX);
  const room = roomMatch?.[1].replace('–', '-') || null;
  const body = roomMatch ? normalized.slice(0, roomMatch.index).trim() : normalized;
  const name = body.match(NAME_SUFFIX);
  const title = name ? body.slice(0, name.index).trim() : body;
  const lower = title.toLocaleLowerCase('ru');
  const lessonType = lessonTypes
    .map((type) => ({ type, index: lower.indexOf(type.toLocaleLowerCase('ru')) }))
    .filter(({ index }) => index >= 0)
    .sort((left, right) => Number(left.type === 'Практика') - Number(right.type === 'Практика')
      || left.index - right.index || right.type.length - left.type.length)[0];

  let subject = title;
  let details = name?.[1] || '';
  let type;
  if (lessonType?.type === 'Практика' && /^(?:Производственная|Учебная) практика(?=[\s.,№]|$)/iu.test(title)) {
    type = 'Практика';
    subject = title.replace(/\s*\.$/u, '');
  } else if (lessonType) {
    type = lessonType.type;
    subject = title.slice(0, lessonType.index).trim();
    details = body.slice(lessonType.index + lessonType.type.length).trim();
  }

  const teacher = details
    .replace(/\(\d{1,3}\s+\d{1,3}\)\s+(?:Практическое занятие|Лабораторная работа|Лекция|Семинар)\s*/giu, '')
    .replace(/\s+/gu, ' ')
    .trim() || null;

  if (!subject) subject = title || normalized;
  if (subject.length > 255) throw new Error('Parsed subject exceeds 255 characters');
  return { subject, lessonType: type || null, teacher, room };
}

async function downloadPdf(sourceUrl) {
  const dates = parseFilenameDates(sourceUrl);
  if (!dates) throw new Error('PDF URL is outside the configured VyatSU schedule path');

  const response = await fetch(sourceUrl, {
    signal: AbortSignal.timeout(30000),
    redirect: 'error',
  });
  if (!response.ok) throw new Error(`VyatSU PDF returned HTTP ${response.status}`);

  const declaredSize = Number(response.headers.get('content-length'));
  if (declaredSize > MAX_PDF_SIZE) throw new Error('VyatSU PDF exceeds the 15 MB limit');
  const bytes = await readResponseBytes(response, MAX_PDF_SIZE);
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== '%PDF-') {
    throw new Error('VyatSU schedule response is not a PDF document');
  }

  return { bytes, dates };
}

export async function parseGroupSchedule(schedule) {
  const { bytes, dates } = await downloadPdf(schedule.sourceUrl);
  if (dates.from !== schedule.from || dates.to !== schedule.to) {
    throw new Error('PDF URL dates do not match the listed schedule period');
  }

  const standardFontDataUrl = fileURLToPath(
    new URL('../../../node_modules/pdfjs-dist/standard_fonts/', import.meta.url),
  );
  const loadingTask = getDocument({ data: bytes, isEvalSupported: false, standardFontDataUrl });
  const document = await loadingTask.promise;
  const textPages = [];
  const lessons = [];
  let lastParsedDate;

  try {
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const textContent = await page.getTextContent();
      textPages.push(textContent.items.map((item) => item.str || '').join(' '));
      const { lessons: pageLessons, lastDay } = getLessonsForPage(
        textContent.items, await page.getOperatorList(), lastParsedDate, schedule.groupCode,
      );
      lessons.push(...pageLessons);
      lastParsedDate = lastDay;
      page.cleanup();
    }
  } finally {
    await loadingTask.destroy();
  }

  const documentText = textPages.join(' ').replace(/\s+/gu, '').toLocaleUpperCase('ru');
  if (!documentText.includes(schedule.groupCode.replace(/\s+/gu, '').toLocaleUpperCase('ru'))) {
    throw new Error(`PDF does not identify group ${schedule.groupCode}`);
  }
  if (lessons.some((lesson) => lesson.date < dates.from || lesson.date > dates.to)) {
    throw new Error('Parsed lesson date is outside the PDF date range');
  }

  for (const { subject, teacher, date, startsAt, subgroup } of lessons) {
    const issues = [];
    if (!subject || ROOM_SUFFIX.exec(subject)?.index === 0 || NAME_SUFFIX.exec(subject)?.index === 0) {
      issues.push('missing subject');
    }
    if (NAME.test(subject)) issues.push('name in subject');
    if (teacher?.match(GROUP_CODE_PATTERN)) issues.push('group in teacher');
    if (teacher && ROOM.test(teacher)) issues.push('room in teacher');
    if (teacher && (/Лекция|Лабораторная работа|Практическое занятие/iu.test(teacher)
      || teacher.split(/\s+/u).length > 8)) issues.push('possible subject in teacher');
    if (issues.length) console.warn('Suspicious schedule entry', {
      groupCode: schedule.groupCode, date, startsAt, subgroup, issues,
    });
  }
  return { ...schedule, lessons };
}

export default { listGroupSchedules, parseGroupSchedule };
