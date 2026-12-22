export default (schedules) => schedules.map((schedule) => {
  const record = schedule.toJSON();
  return {
    id: record.id,
    groupCode: record.groupCode,
    date: record.date,
    startsAt: record.startsAt,
    endsAt: record.endsAt,
    subject: record.subject,
    teacher: record.teacher,
    room: record.room,
    subgroup: record.subgroup,
    sourceId: record.sourceId,
  };
});
