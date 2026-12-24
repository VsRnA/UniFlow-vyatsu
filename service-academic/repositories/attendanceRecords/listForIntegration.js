import { sequelize, QueryTypes } from '#db';

export default async ({ groupCode, from, to, page, limit }) => {
  const offset = (page - 1) * limit;
  const replacements = { groupCode, from, to, limit, offset };
  const where = `schedules.group_code = :groupCode
    AND schedules.date >= :from AND schedules.date <= :to
    AND attendance_sessions.state = 'closed'`;
  const [items, count] = await Promise.all([
    sequelize.query(`
      SELECT attendance_sessions.id AS "sessionId",
        attendance_records.user_id AS "userId",
        attendance_records.state AS "state",
        attendance_records.updated_at AS "changedAt",
        schedules.group_code AS "groupCode",
        schedules.date AS "date",
        schedules.starts_at AS "startsAt",
        schedules.ends_at AS "endsAt",
        schedules.subject AS "subject",
        schedules.room AS "room"
      FROM attendance_records
      INNER JOIN attendance_sessions ON attendance_sessions.id = attendance_records.session_id
      INNER JOIN schedules ON schedules.id = attendance_sessions.schedule_id
      WHERE ${where}
      ORDER BY schedules.date ASC, schedules.starts_at ASC, attendance_records.user_id ASC
      LIMIT :limit OFFSET :offset
    `, { replacements, type: QueryTypes.SELECT }),
    sequelize.query(`
      SELECT COUNT(*) AS "total"
      FROM attendance_records
      INNER JOIN attendance_sessions ON attendance_sessions.id = attendance_records.session_id
      INNER JOIN schedules ON schedules.id = attendance_sessions.schedule_id
      WHERE ${where}
    `, { replacements, type: QueryTypes.SELECT }),
  ]);

  return { items, total: Number(count[0]?.total || 0) };
};
