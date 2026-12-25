import { GROUP_CODE_PATTERN, groupPattern } from './schedule.js';

export function splitLessonLines(lines, groupCode) {
  const text = lines.map((line) => line.text).join(' ').replace(/\s+/gu, ' ').trim();
  const pattern = new RegExp(
    `${groupPattern(groupCode)}(?:\\s*,?\\s*(\\d{1,2})\\s*подгруппа)?(?:\\s+|$)`,
    'giu',
  );
  const starts = [...text.matchAll(pattern)];
  const parts = starts.map((match, index) => ({
    text: text.slice(match.index + match[0].length, starts[index + 1]?.index).trim(),
    subgroup: match[1] || null,
  }));
  // An unlabelled shared lesson can precede labelled subgroup alternatives.
  const prefix = starts.length ? text.slice(0, starts[0].index).trim() : '';
  if (prefix) parts.unshift({ text: prefix, subgroup: null });
  return parts.filter((block) => block.text);
}

const ROOM = /(?:^|\s)(\d{1,2}[-–]\d{2,4}(?:\/\d+)?[\p{L}]?|ауд\.?\s*\d+[\p{L}\d/-]*)(?=[.,;]?\s|[.,;]?$)/iu;
const ROOM_SUFFIX = new RegExp(ROOM.source + '[.,;]?$', 'iu');
const NAME = /(?:^|\s)(\p{Lu}[\p{L}-]+\s+\p{Lu}\.\s*\p{Lu}\.)/u;
const NAME_SUFFIX = new RegExp(NAME.source + '$', 'u');

// JS word boundaries do not recognise Russian letters. Match whole terms only.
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
].map((type) => ({
  type,
  pattern: new RegExp(`(?<![\\p{L}\\p{N}])${type}(?![\\p{L}\\p{N}])`, 'iu'),
}));

const PRACTICE_NOTE = /\s*\(?в рамках (?:практической|практ\.)\s*(?:подготовки|подг\.)\)?\.?$/iu;

export function parseLessonContent(value) {
  const normalized = value.replace(/\s+/gu, ' ').trim().replace(/_+$/u, '').trim()
    .replace(PRACTICE_NOTE, '').trim();
  const online = normalized.match(/#%\$(https:\/\/my\.mts-link\.ru\/[^\s#]+)#%\$$/iu);
  const roomMatch = online && online[1].length <= 128 ? online : normalized.match(ROOM_SUFFIX);
  const room = roomMatch?.[1].replace('–', '-') || null;
  if (room && room.length > 128) throw new Error('Parsed room exceeds 128 characters');
  const body = (roomMatch ? normalized.slice(0, roomMatch.index) : normalized).trim()
    .replace(PRACTICE_NOTE, '').trim();
  const name = body.match(NAME_SUFFIX);
  const title = name ? body.slice(0, name.index).trim() : body;
  const lessonType = lessonTypes
    .map(({ type, pattern }) => ({ type, index: title.search(pattern) }))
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

export function lessonIssues({ subject, teacher }) {
  const issues = [];
  if (subject.match(GROUP_CODE_PATTERN)) issues.push('group in subject');
  if (!subject || ROOM_SUFFIX.exec(subject)?.index === 0 || NAME_SUFFIX.exec(subject)?.index === 0) {
    issues.push('missing subject');
  }
  if (NAME.test(subject)) issues.push('name in subject');
  if (teacher?.match(GROUP_CODE_PATTERN)) issues.push('group in teacher');
  if (teacher && ROOM.test(teacher)) issues.push('room in teacher');
  if (teacher && (/Лекция|Лабораторная работа|Практическое занятие/iu.test(teacher)
    || teacher.split(/\s+/u).length > 8)) issues.push('possible subject in teacher');
  return issues;
}
