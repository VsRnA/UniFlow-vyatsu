import { GROUP_CODE_PATTERN, isCalendarDate } from './schedule.js';

function groupItemsByLine(items) {
  const sortedItems = items
    .filter((item) => item.str.trim())
    .map((item) => ({
      source: item,
      text: item.str.trim(),
      x: item.transform[4],
      y: item.transform[5],
    }))
    .sort((left, right) => right.y - left.y || left.x - right.x);
  const lines = [];

  for (const item of sortedItems) {
    const line = lines.at(-1);
    if (line && Math.abs(line.y - item.y) <= 1.5) {
      line.items.push(item);
      line.y += (item.y - line.y) / line.items.length;
      continue;
    }
    lines.push({ y: item.y, items: [item] });
  }

  lines.forEach((line) => {
    line.items.sort((left, right) => left.x - right.x);
    line.text = line.items.map((item) => item.text).join(' ').replace(/\s+/gu, ' ').trim();
  });
  return lines;
}

const INTERVAL = /^((?:[01]?\d|2[0-3]):[0-5]\d)-((?:[01]?\d|2[0-3]):[0-5]\d)$/;

function getTimeRows(lines) {
  const candidates = [];
  for (const { items, y } of lines) {
    // PDF.js can return the two times and dash as separate text items.
    // Stop at the end of the interval, before adjacent subjects or room numbers.
    for (let first = 0; first < items.length; first += 1) {
      const start = items[first];
      if (!/^\d/.test(start.text)) continue;
      let text = '';
      for (let end = first; end < items.length && text.length < 11; end += 1) {
        if (items[end].x - start.x > 90) break;
        const token = items[end].text;
        // Consume only the interval. A number in "15:30 3D" belongs to the title.
        let consumed = 0;
        let match;
        while (consumed < token.length && text.length < 11 && /[\d:\s–—−-]/u.test(token[consumed])) {
          const char = token[consumed++];
          if (/\s/u.test(char)) continue;
          text += char.replace(/[–—−]/u, '-');
          match = INTERVAL.exec(text);
          if (match) break;
        }
        const trailing = token.slice(consumed).trim();
        if (trailing && (!match || (/^\d/u.test(token[consumed]) && !/^\d+\p{L}/u.test(trailing)))) break;
        if (!match) continue;
        candidates.push({
          y, x: start.x, startsAt: match[1].padStart(5, '0'), endsAt: match[2].padStart(5, '0'),
          trailing,
          tokens: items.slice(first, end + 1).map((token) => token.source),
        });
        break;
      }
    }
  }
  if (!candidates.length) return [];

  // Prefer a repeated column to incidental time ranges in the subject text.
  const column = candidates.map(({ x }) => ({
    x, count: candidates.filter((row) => Math.abs(row.x - x) <= 8).length,
  })).sort((a, b) => b.count - a.count || a.x - b.x)[0];
  const rows = [];
  for (const row of candidates) {
    if (Math.abs(row.x - column.x) > 8 || Math.abs(rows.at(-1)?.y - row.y) <= 2) continue;
    if (row.startsAt >= row.endsAt) throw new Error('Invalid timetable interval');
    rows.push(row);
  }
  return rows;
}

function parseDate(value) {
  const match = value.match(/\b(\d{1,2})\.(\d{1,2})\.(\d{2,4})\b/u);
  if (!match) return null;

  const [, day, month, rawYear] = match;
  const year = rawYear.length === 2 ? `20${rawYear}` : rawYear;
  const date = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  if (!isCalendarDate(date)) throw new Error(`Invalid timetable date: ${date}`);
  return date;
}

function nextDate(date) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + 1);
  return value.toISOString().slice(0, 10);
}

export function createTable() {
  return { cells: [], warnings: [], pages: 0, pending: [] };
}

function isCover(items) {
  const text = items.map(({ str }) => str).join(' ').replace(/\s+/gu, '');
  return /расписаниеучебныхзанятий/iu.test(text) && /интервал/iu.test(text)
    && !/\d[:.]\d{2}/u.test(text) && text.match(GROUP_CODE_PATTERN)?.length === 1;
}

function hasGroup(lines) {
  return lines.some(({ text }) => text.match(GROUP_CODE_PATTERN));
}

export function appendPage(table, items, bordersForColumn) {
  table.pages += 1;
  const pageLines = groupItemsByLine(items);
  if (pageLines.some(({ text }) => /(?:^|\s)интервал(?:\s|$)/iu.test(text))) table.hasHeader = true;
  const rows = getTimeRows(pageLines);
  const last = table.cells.at(-1);
  if (!rows.length) {
    if (table.pages === 1 && isCover(items)) return;
    table.warnings.push({ code: 'NO_TIME_ROWS', page: table.pages });
    return;
  }
  const timeX = Math.min(...rows.map((row) => row.x));
  const borders = bordersForColumn(timeX);
  const tokens = new Set(rows.flatMap((row) => row.tokens));
  for (const line of pageLines) {
    const broken = line.items.some(({ source, x, text }) => !tokens.has(source)
      && Math.abs(x - timeX) <= 8 && /^[\d:?–—−-]/u.test(text) && !parseDate(text));
    if (broken) table.warnings.push({ code: 'UNPARSED_TIME', page: table.pages, y: line.y });
  }
  const dates = items.filter((item) => item.transform[4] < timeX)
    .sort((a, b) => b.transform[5] - a.transform[5])
    .map((item) => parseDate(item.str)).filter(Boolean);
  const content = groupItemsByLine(items.filter((item) => !tokens.has(item) && item.transform[4] >= timeX + 20))
    .map(({ text, y }) => ({ text, y }));

  // Labels sit near the end of each day. A continued day may have no label on this sheet.
  const dayCount = rows.filter((row, i) => !i || row.startsAt <= rows[i - 1].startsAt).length;
  const continues = last && rows[0].startsAt > last.startsAt && dates.length < dayCount;
  let label = 0;
  let date = last?.date;
  if (dates.length > dayCount) table.warnings.push({ code: 'EXTRA_DATE_LABEL', page: table.pages });

  for (const [i, row] of rows.entries()) {
    const prev = rows[i - 1];
    const next = rows[i + 1];
    if ((!prev && !continues) || (prev && row.startsAt <= prev.startsAt)) {
      date = dates[label++] ?? (date && nextDate(date));
      if (!date) throw new Error('Could not read a date for a timetable day');
      if (label > dates.length) table.warnings.push({ code: 'INFERRED_DATE', page: table.pages });
    }

    const topRule = borders.findLast((y) => y > row.y && (!prev || y < prev.y));
    const bottomRule = borders.find((y) => y < row.y && (!next || y > next.y));
    // At a page break the time can be printed on either half of a tall cell.
    const pageTop = continues && borders.length ? Infinity : row.y + 20;
    const pageBottom = borders.length ? -Infinity : row.y - 20;
    const top = topRule ?? (prev ? (prev.y + row.y) / 2 : pageTop);
    const bottom = bottomRule ?? (next ? (next.y + row.y) / 2 : pageBottom);
    if (!prev && last?.open && date === last.date && topRule !== undefined) {
      const upperRule = borders.findLast((y) => y > topRule + 2);
      const overflow = content.filter((line) => line.y > topRule && line.y < (upperRule ?? Infinity));
      if (overflow.length && (upperRule !== undefined || (continues && hasGroup(overflow)))) {
        last.lines.push(...overflow);
      } else if (overflow.length) {
        table.warnings.push({ code: 'UNCERTAIN_CONTINUATION', page: table.pages });
      }
    }
    const lines = content.filter((line) => line.y <= top && line.y > bottom);
    if (row.trailing) {
      lines.unshift({ text: row.trailing, y: row.y });
      lines.sort((a, b) => b.y - a.y);
    }
    if (!prev && table.pending.length) {
      if (continues && topRule === undefined) lines.unshift(...table.pending);
      else table.warnings.push({ code: 'UNCERTAIN_CONTINUATION', page: table.pages });
      table.pending = [];
    }
    if (!next) {
      const remainder = content.filter((line) => line.y <= bottom);
      if (hasGroup(remainder)) table.pending = remainder;
    }
    if (prev && topRule !== undefined) {
      const previousBottom = table.cells.at(-1).bottom;
      if (previousBottom - topRule > 3 && content.some(({ y }) => y <= previousBottom && y > topRule)) {
        table.warnings.push({ code: 'UNASSIGNED_CELL', page: table.pages });
      }
    }
    table.cells.push({
      page: table.pages, date, startsAt: row.startsAt, endsAt: row.endsAt,
      top, bottom, open: bottomRule === undefined && !next,
      lines,
    });
  }
}
