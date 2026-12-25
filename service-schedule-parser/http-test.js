import { createServer } from 'node:http';
import { isCalendarDate, isGroupCode, parseFilenameDates } from './adapters/scheduleSource/vyatsu/schedule.js';
import { sendMetrics } from '#infrastructure/metrics.js';

export function createParserServer({ findScheduleByUrl, parseGroupSchedule }) {
  return createServer(async (req, res) => {
    function send(status, body) {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(body, null, 2));
    }

    try {
      const { pathname, searchParams } = new URL(req.url, 'http://localhost');
      if (pathname === '/metrics' && req.method === 'GET') return sendMetrics(res);
      if (pathname !== '/parse') return send(404, { error: 'Use GET /parse?url=...' });
      if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        return send(405, { error: 'GET required' });
      }

      const sourceUrl = URL.parse(searchParams.get('url'))?.href;
      const dates = parseFilenameDates(sourceUrl);
      if (!dates) return send(400, { error: 'Invalid schedule PDF path or period' });

      const from = searchParams.get('from') ?? dates.from;
      const to = searchParams.get('to') ?? dates.to;
      if (!isCalendarDate(from) || !isCalendarDate(to) || from > to) {
        return send(400, { error: 'Expected valid YYYY-MM-DD dates with from <= to' });
      }
      if (from < dates.from || to > dates.to) {
        return send(400, { error: `Requested dates must be within ${dates.from} to ${dates.to}` });
      }

      const groupCode = searchParams.get('groupCode')?.trim();
      if (groupCode && !isGroupCode(groupCode)) {
        return send(400, { error: 'Invalid groupCode' });
      }
      const schedule = groupCode
        ? { groupCode, sourceUrl, from: dates.from, to: dates.to }
        : await findScheduleByUrl(sourceUrl);
      if (!schedule) return send(404, { error: 'PDF not in current catalog. Supply groupCode for archived PDFs.' });

      const result = await parseGroupSchedule(schedule);
      const lessons = result.lessons.filter(({ date }) => date >= from && date <= to);
      send(200, { ...result, from, to, lessons, count: lessons.length });
    } catch (error) {
      send(error.name === 'TimeoutError' ? 504 : 502, { error: error.message });
    }
  });
}

if (import.meta.main) {
  const adapter = await import('./adapters/scheduleSource/vyatsu/index.js');
  createParserServer(adapter).listen(3080, '0.0.0.0', () => console.log('Parser HTTP test server listening on port 3080'));
}
