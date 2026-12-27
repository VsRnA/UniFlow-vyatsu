export default (schedules) => schedules.map((schedule) => {
  const record = typeof schedule.toJSON === 'function' ? schedule.toJSON() : schedule;
  return {
    id: record.id,
    groupCode: record.groupCode,
    date: record.date,
    startsAt: record.startsAt,
    endsAt: record.endsAt,
    lessonType: record.lessonType ?? null,
    subject: record.subject,
    teacher: record.teacher,
    teacherUserId: record.teacherUserId,
    room: record.room,
    ...(record.roomChanged ? { roomChanged: true, originalRoom: record.originalRoom ?? null } : {}),
    subgroup: record.subgroup,
    sourceId: record.sourceId,
  };
});
