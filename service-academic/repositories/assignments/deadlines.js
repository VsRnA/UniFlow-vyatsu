import { sequelize, QueryTypes } from '#db';

// Only the latest submission can replace the original deadline.
export default async ({ afterId }) => sequelize.query(`
  WITH due AS (
    SELECT a.id, a.title, a.due_at, a.allow_resubmission, c.group_code
    FROM assignments a JOIN course_offerings c ON c.id = a.course_id
    WHERE a.id > $1 AND a.state = 'published' AND c.is_active AND (
      (a.due_at > now() AND a.due_at <= now() + interval '24 hours')
      OR EXISTS (
        SELECT 1 FROM submissions s WHERE s.assignment_id = a.id AND s.state = 'returned'
          AND s.revision_due_at > now() AND s.revision_due_at <= now() + interval '24 hours'
      )
    )
    ORDER BY a.id LIMIT 50
  ), latest AS (
    SELECT DISTINCT ON (s.assignment_id, s.user_id) s.assignment_id, s.user_id, s.state, s.submitted_at, s.revision_due_at
    FROM submissions s JOIN due ON due.id = s.assignment_id
    ORDER BY s.assignment_id, s.user_id, s.attempt_number DESC
  )
  SELECT d.id, d.title, d.group_code AS "groupCode", d.due_at AS "dueAt",
    ARRAY(
      SELECT user_id FROM latest WHERE assignment_id = d.id
      UNION SELECT user_id FROM grade_records WHERE assignment_id = d.id
    ) AS excluded,
    COALESCE((
      SELECT json_agg(json_build_object('userId', l.user_id, 'dueAt', COALESCE(l.revision_due_at, d.due_at)))
      FROM latest l WHERE l.assignment_id = d.id AND l.state = 'returned' AND d.allow_resubmission
      AND NOT EXISTS (SELECT 1 FROM grade_records g WHERE g.assignment_id = d.id AND g.user_id = l.user_id AND g.created_at >= l.submitted_at)
    ), '[]'::json) AS revisions
  FROM due d ORDER BY d.id
`, { bind: [afterId], type: QueryTypes.SELECT });
