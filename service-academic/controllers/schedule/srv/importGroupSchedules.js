import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';
import nats from '#nats';
import { trackImport } from '#infrastructure/scheduleMetrics.js';
import replaceScheduleRange from './replaceRange.js';
import config from '#config';

dayjs.extend(utc);
dayjs.extend(timezone);

const PARSER_PAGE_SIZE = 50;
const PARSER_BATCH_SIZE = 5;
const IMPORT_SUBJECTS = {
  list: 'scheduleParser.v1.listGroupSchedules',
  parse: 'scheduleParser.v1.parseGroupSchedules',
};

function getLocalDate(timeZone) {
  return dayjs().tz(timeZone).format('YYYY-MM-DD');
}

async function importScheduleBatch(schedules, totals, retry) {
  let response;
  try {
    response = await nats.request(IMPORT_SUBJECTS.parse, {
      payload: { schedules },
    }, { timeout: 60000 });
    if (!Array.isArray(response?.results)) throw new Error('Invalid parser response');
  } catch (error) {
    if (retry && ['TIMEOUT', '503', 'DISCONNECT'].includes(error.code)) retry.push(...schedules);
    else totals.failed += schedules.length;
    console.error('Could not parse a schedule batch:', error);
    return;
  }

  for (const schedule of schedules) {
    const matches = response.results.filter((item) => item?.groupCode === schedule.groupCode);
    const result = matches.length === 1 ? matches[0] : null;
    if (retry && (result?.status === 'TIMEOUT' || (result?.status === 'FAILED' && result.retryable))) {
      retry.push(schedule);
      continue;
    }
    if (!result || result.error || result.status !== 'SUCCESS'
        || result.sourceUrl !== schedule.sourceUrl || result.from !== schedule.from || result.to !== schedule.to
        || !Array.isArray(result.lessons) || !result.lessons.length
        || result.statistics?.parsedLessons !== result.lessons.length
        || !Array.isArray(result.warnings) || result.warnings.some((warning) => warning?.code !== 'CHECK_FIELDS')) {
      totals.failed += 1;
      console.error('Rejected schedule import', {
        groupCode: schedule.groupCode, status: result?.status, error: result?.error || 'Invalid or empty response',
      });
      continue;
    }

    try {
      const saved = await replaceScheduleRange({
        fromParser: true,
        groupCode: result.groupCode,
        from: result.from,
        to: result.to,
        lessons: result.lessons.map((lesson) => ({
          ...lesson,
          sourceId: result.sourceUrl,
        })),
      });
      if (saved === null) {
        totals.protected += 1;
        continue;
      }
      totals.saved += 1;
      console.info(
        `Imported schedule for ${result.groupCode} (${result.from}..${result.to}): ${result.lessons.length} lessons`,
      );
    } catch (error) {
      totals.failed += 1;
      console.error(`Could not save schedule for ${result.groupCode}:`, error);
    }
  }
}

async function importGroups() {
  const date = getLocalDate(config.APP_TIMEZONE);
  let page = 1;
  const totals = { found: 0, saved: 0, protected: 0, failed: 0, noPdf: 0, ambiguous: 0, retried: 0 };
  const retry = [];

  while (page !== null) {
    const response = await nats.request(IMPORT_SUBJECTS.list, {
      payload: { date, page, pageSize: PARSER_PAGE_SIZE },
    }, { timeout: 60000 });

    for (let offset = 0; offset < response.schedules.length; offset += PARSER_BATCH_SIZE) {
      const schedules = response.schedules.slice(offset, offset + PARSER_BATCH_SIZE);
      await importScheduleBatch(schedules, totals, retry);
      totals.found += schedules.length;
    }

    totals.noPdf += response.skippedGroups;
    totals.ambiguous += response.ambiguousGroups?.length ?? 0;
    if (response.ambiguousGroups?.length) {
      console.warn('Ambiguous schedule PDFs', response.ambiguousSchedules ?? response.ambiguousGroups);
    }
    if (response.nextPage !== null && response.nextPage !== page + 1) throw new Error('Invalid schedule pagination');
    page = response.nextPage;
  }

  // One bounded second pass, without resubmitting successes or permanent failures.
  totals.retried = retry.length;
  for (let offset = 0; offset < retry.length; offset += PARSER_BATCH_SIZE) {
    await importScheduleBatch(retry.slice(offset, offset + PARSER_BATCH_SIZE), totals);
  }
  console.info(`Schedule import finished for ${date}`, totals);
  return totals;
}

export default () => trackImport(importGroups);
