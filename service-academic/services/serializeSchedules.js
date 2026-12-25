export default (schedules) => schedules.map((schedule) => {
  const record = typeof schedule.toJSON === 'function' ? schedule.toJSON() : schedule;
  return {
    id: record.id,
    groupCode: record.groupCode,
    date: record.date,
    startsAt: record.startsAt,
    endsAt: record.endsAt,
    subject: record.subject,
    lessonType: record.lessonType ?? null,
    teacher: record.teacher,
    teacherUserId: record.teacherUserId,
    room: record.room,
    subgroup: record.subgroup,
    sourceId: record.sourceId,
  };
});
