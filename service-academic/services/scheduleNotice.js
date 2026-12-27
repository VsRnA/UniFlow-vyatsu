import nats from '#infrastructure/nats.js';

// Row IDs and the order of lessons can change on each import.
export function timetableSignature(lessons) {
  return lessons.map(row => JSON.stringify([
    row.date, row.startsAt, row.endsAt, row.subject, row.lessonType,
    row.room, row.teacher, row.teacherUserId, row.subgroup,
  ])).sort().join('\n');
}

export async function scheduleNotice(payload) {
  try {
    await nats.request('backend.notices.v1.schedule', { payload }, { timeout: 3000 });
  } catch (error) {
    console.error('Schedule notice failed', { code: error.code });
  }
}

export function roomNotice(schedule, room, actorId) {
  return scheduleNotice({
    groupCode: schedule.groupCode,
    subgroup: schedule.subgroup,
    actorId,
    body: `${schedule.subject} · ${schedule.date} в ${schedule.startsAt.slice(0, 5)} · аудитория: ${room || 'уточняется'}`,
  });
}
