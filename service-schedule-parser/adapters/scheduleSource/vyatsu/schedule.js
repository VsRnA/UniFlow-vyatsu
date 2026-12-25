export function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export const GROUP_CODE_PATTERN = /[\p{L}]{1,12}-\d{4}-\d{2}-\d{2}(?:-\d{2})?/gu;
const GROUP_CODE = new RegExp(`^${GROUP_CODE_PATTERN.source}$`, 'u');
export const isGroupCode = (code) => typeof code === 'string' && GROUP_CODE.test(code);

// PDF.js may split one identifier into several text items, even within a number.
export function groupPattern(code) {
  if (!isGroupCode(code)) throw new Error('Invalid groupCode');
  return `(?<!\\p{L})${[...code].join('\\s*')}(?!\\d|\\s*-\\s*\\d{2}(?!\\d))`;
}

const PDF_PATH_PATTERN = /^\/reports\/schedule\/Group\/(\d+)_(\d+)_(\d{8})_(\d{8})\.pdf$/;

export function parseFilenameDates(url) {
  const parsedUrl = URL.parse(url);
  if (!parsedUrl || parsedUrl.origin !== 'https://old.vyatsu.ru' || parsedUrl.protocol !== 'https:'
      || parsedUrl.username || parsedUrl.password || parsedUrl.search || parsedUrl.hash) return null;

  const match = parsedUrl.pathname.match(PDF_PATH_PATTERN);
  if (!match) return null;

  const [, sourceGroupId, groupNumber, fromValue, toValue] = match;
  const from = `${fromValue.slice(4, 8)}-${fromValue.slice(2, 4)}-${fromValue.slice(0, 2)}`;
  const to = `${toValue.slice(4, 8)}-${toValue.slice(2, 4)}-${toValue.slice(0, 2)}`;
  if (!isCalendarDate(from) || !isCalendarDate(to) || from > to) return null;

  return { from, to, sourceGroupId, groupNumber };
}

export function parseOverrides(value = '{}') {
  const overrides = JSON.parse(value.trim() || '{}');
  if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) {
    throw new Error('VYATSU_PDF_OVERRIDES must be a JSON object');
  }
  for (const [group, file] of Object.entries(overrides)) {
    if (!isGroupCode(group) || typeof file !== 'string' || file.includes('/')
        || !parseFilenameDates('https://old.vyatsu.ru/reports/schedule/Group/' + file)) {
      throw new Error(`Invalid VYATSU_PDF_OVERRIDES entry for ${group}`);
    }
  }
  return overrides;
}

// A pin can only resolve a tie between candidates already published for this group and period.
export function selectSchedules(schedules, date, preferredFile) {
  const eligible = schedules.filter((item) => item.to >= date);
  const current = eligible.filter((item) => item.from <= date);
  const candidates = current.length ? current : eligible;
  candidates.sort((a, b) => current.length ? b.from.localeCompare(a.from) : a.from.localeCompare(b.from));
  const matches = candidates.filter((item) => item.from === candidates[0].from);
  if (matches.length > 1 && preferredFile) {
    const pinned = matches.find((item) => item.sourceUrl.endsWith('/' + preferredFile));
    if (pinned) return [pinned];
  }
  return matches;
}
