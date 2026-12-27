import { sequelize, QueryTypes } from '#db';

export default (query, options) => sequelize.query(`
  SELECT a.id AS "sessionId", a.schedule_id AS "scheduleId", a.state,
         a.closes_at AS "closesAt", s.date, s.starts_at AS "startsAt", s.ends_at AS "endsAt", s.subject,
         r.state AS mark,
         (COUNT(*) FILTER (WHERE r.state = 'present') OVER ())::int AS "presentCount",
         (COUNT(*) FILTER (WHERE r.state IN ('present', 'absent')) OVER ())::int AS "markedCount"
  FROM attendance_sessions a
  JOIN schedules s ON s.id = a.schedule_id
  LEFT JOIN attendance_records r ON r.session_id = a.id AND r.user_id = :userId
  WHERE s.group_code = :groupCode
    AND ${query.teacherUserId === undefined
    ? "(r.id IS NOT NULL OR (:includeOpen AND a.state = 'open' AND a.opens_at <= NOW() AND a.closes_at > NOW()))"
    : 's.teacher_user_id = :teacherUserId'}
  ORDER BY a.opens_at DESC, a.id DESC LIMIT :limit
`, {
  ...options?.sequelizeOptions,
  type: QueryTypes.SELECT,
  replacements: {
    includeOpen: query.includeOpen === true,
    groupCode: query.groupCode, userId: query.userId,
    teacherUserId: query.teacherUserId, limit: query.limit,
  },
});
