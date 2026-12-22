import { rSchedules } from '#repositories';
import config from '#config';
import assertValidDateRange from '../lib/assertValidDateRange.js';
import getDateInTimeZone from '#services/getDateInTimeZone.js';
import serializeSchedules from '#services/serializeSchedules.js';

export default async (query) => {
  const today = getDateInTimeZone({ timeZone: config.APP_TIMEZONE });
  const from = query.from || today;
  const to = query.to || today;
  assertValidDateRange(from, to);

  const schedules = await rSchedules.list({
    groupCode: query.groupCode,
    from,
    to,
  });
  return serializeSchedules(schedules);
};
