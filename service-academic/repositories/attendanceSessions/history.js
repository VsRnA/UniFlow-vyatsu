import { sequelize, QueryTypes } from '#db';

export default (query, options) => sequelize.query(`
  SELECT a.id AS "sessionId", a.schedule_id AS "scheduleId", a.state,
         a.closes_at AS "closesAt", s.date, s.starts_at AS "startsAt", s.ends_at AS "endsAt", s.subject,
         s.teacher, s.lesson_type AS "lessonType", s.room,
         r.state AS mark, r.updated_at AS "markedAt",
         ${query.teacherUserId !== undefined ? `
         totals.present AS "presentCount", totals.marked AS "markedCount"` : `
         (COUNT(*) FILTER (WHERE r.state = 'present') OVER ())::int AS "presentCount",
         (COUNT(*) FILTER (WHERE r.state IN ('present', 'absent')) OVER ())::int AS "markedCount"`}
  FROM attendance_sessions a
  JOIN schedules s ON s.id = a.schedule_id
  LEFT JOIN attendance_records r ON r.session_id = a.id AND r.user_id = :userId
  ${query.teacherUserId !== undefined ? `
  CROSS JOIN LATERAL (
    SELECT COUNT(*) FILTER (WHERE state = 'present')::int AS present,
           COUNT(*) FILTER (WHERE state IN ('present', 'absent'))::int AS marked
    FROM attendance_records WHERE session_id = a.id
  ) totals` : ''}
  WHERE s.group_code = :groupCode
    ${query.from ? 'AND s.date >= :from AND s.date < :until' : ''}
    AND ${query.teacherUserId === undefined
    ? "(r.id IS NOT NULL OR (:semester AND a.opens_at <= NOW() AND (a.state = 'closed' OR a.closes_at <= NOW())) OR (:includeOpen AND a.state = 'open' AND a.opens_at <= NOW() AND a.closes_at > NOW()))"
    : 's.teacher_user_id = :teacherUserId'}
  ORDER BY a.opens_at DESC, a.id DESC ${query.limit ? 'LIMIT :limit' : ''}
`, {
  ...options?.sequelizeOptions,
  type: QueryTypes.SELECT,
  replacements: {
    semester: Boolean(query.from), from: query.from, until: query.until,
    includeOpen: query.includeOpen === true,
    groupCode: query.groupCode, userId: query.userId,
    teacherUserId: query.teacherUserId, limit: query.limit,
  },
});
