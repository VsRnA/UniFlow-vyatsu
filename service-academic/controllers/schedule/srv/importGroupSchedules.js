import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';
import nats from '#nats';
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

async function importScheduleBatch(schedules) {
  const response = await nats.request(IMPORT_SUBJECTS.parse, {
    payload: { schedules },
  }, { timeout: 60000 });

  for (const result of response.results) {
    if (result.error) {
      console.error(`Schedule import failed for ${result.groupCode}: ${result.error}`);
      continue;
    }

    try {
      await replaceScheduleRange({
        fromParser: true,
        groupCode: result.groupCode,
        from: result.from,
        to: result.to,
        lessons: result.lessons.map((lesson) => ({
          ...lesson,
          sourceId: result.sourceUrl,
        })),
      });
      console.info(
        `Imported schedule for ${result.groupCode} (${result.from}..${result.to}): ${result.lessons.length} lessons`,
      );
    } catch (error) {
      console.error(`Could not save schedule for ${result.groupCode}:`, error);
    }
  }
}

export default async () => {
  const date = getLocalDate(config.APP_TIMEZONE);
  let page = 1;
  let scheduledGroups = 0;
  let skippedGroups = 0;

  while (page !== null) {
    const response = await nats.request(IMPORT_SUBJECTS.list, {
      payload: { date, page, pageSize: PARSER_PAGE_SIZE },
    }, { timeout: 60000 });

    for (let offset = 0; offset < response.schedules.length; offset += PARSER_BATCH_SIZE) {
      const schedules = response.schedules.slice(offset, offset + PARSER_BATCH_SIZE);
      try {
        await importScheduleBatch(schedules);
      } catch (error) {
        console.error('Could not parse a schedule batch:', error);
      }
      scheduledGroups += schedules.length;
    }

    skippedGroups += response.skippedGroups;
    page = response.nextPage;
  }

  console.info(
    `Schedule import finished for ${date}: ${scheduledGroups} groups found, ${skippedGroups} groups without a current PDF`,
  );
};
