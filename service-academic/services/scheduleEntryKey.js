import { createHash } from 'node:crypto';

export default (schedule) => createHash('sha256')
  .update(JSON.stringify([
    schedule.groupCode,
    schedule.sourceId || null,
    schedule.date,
    schedule.startsAt,
    schedule.endsAt,
    schedule.subject,
    schedule.subgroup || '',
  ]))
  .digest('hex');
