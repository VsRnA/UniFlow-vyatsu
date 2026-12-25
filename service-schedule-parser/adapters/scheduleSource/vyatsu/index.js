import { increment } from '#infrastructure/metrics.js';
import config from '#config';
import { createDocumentCache } from './cache.js';
import { createDiskCache } from './diskCache.js';
import { listGroupSchedules } from './catalog.js';
import { download } from './download.js';
import { parseTable } from './parse.js';
import { readTable } from './pdf.js';
import { isGroupCode, parseFilenameDates } from './schedule.js';

export { findScheduleByUrl, listGroupSchedules } from './catalog.js';
export { parseLessonContent, splitLessonLines } from './lesson.js';
export { isCalendarDate, parseFilenameDates } from './schedule.js';

const cached = createDocumentCache();
const onDisk = createDiskCache(config.SCHEDULE_CACHE_DIR);

export async function parseGroupSchedule(schedule) {
  const { groupCode, sourceUrl, from, to } = schedule;
  if (!isGroupCode(groupCode)) throw new Error('Invalid groupCode');
  const dates = parseFilenameDates(sourceUrl);
  if (!dates || from !== dates.from || to !== dates.to) {
    throw new Error('Invalid VyatSU PDF URL or schedule period');
  }
  return cached(JSON.stringify([groupCode, sourceUrl]), async () => {
    const start = performance.now();
    increment('documents');
    try {
      const bytes = await download(sourceUrl, 15 * 1024 * 1024, 30000);
      const result = await onDisk(schedule, bytes, async () => {
        const table = await readTable(bytes, groupCode);
        return parseTable(table, { groupCode, sourceUrl, from, to });
      });
      increment('lessons', result.lessons.length);
      increment('warnings', result.warnings.length);
      increment(result.status.toLowerCase());
      if (result.warnings.length) console.warn('Schedule warnings', groupCode, result.warnings.slice(0, 5));
      return result;
    } catch (error) {
      increment('failures');
      if (error.name === 'TimeoutError') increment('timeouts');
      throw error;
    } finally {
      increment('duration_seconds', (performance.now() - start) / 1000);
    }
  });
}

export default { listGroupSchedules, parseGroupSchedule };
