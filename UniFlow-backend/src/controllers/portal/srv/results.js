import { signalNotices } from '#infrastructure/noticeStream.js';
import notify from '#services/studentNotice.js';
import db from '#db';
import { ConflictError, ForbiddenError } from '#errors';
import { rAcademicCourses, rFinalResults, rStudentNotices } from '#repos';
import { assertStudent, assertTeacher, getGroupRole } from '#services/groupAccess.js';

export async function listResults({ groupId, role, userId }) {
  const criteria = role === 'teacher' ? {
    teacherId: userId,
  } : {
    userId,
  };
  const rows = await rFinalResults.list({
    groupId,
    ...criteria,
  });
  return rows.map(({ id, userId: studentId, subject, term, mark }) => ({
    id,
    userId: studentId,
    subject,
    term,
    mark,
  }));
}

export async function publishResult(
  { groupId, groupCode, role, userId: teacherId },
  { courseId, userId, term, mark },
) {
  assertTeacher(role);
  const course = await rAcademicCourses.get(courseId);
  if (course.groupCode !== groupCode || course.teacherUserId !== teacherId) {
    throw new ForbiddenError();
  }
  assertStudent(await getGroupRole({
    groupCode,
    userId,
  }));
  try {
    return await db.sequelize.transaction(async (transaction) => {
      const options = {
        sequelizeOptions: {
          transaction,
        },
      };
      const result = await rFinalResults.create(
        {
          groupId,
          teacherId,
          userId,
          courseId,
          subject: course.name,
          term,
          mark,
        },
        options,
      );
      await notify(
        'reviews',
        {
          groupId,
          userId,
          targetKind: 'result',
          targetId: result.id,
          body: `Итог по дисциплине «${course.name}» — ${mark}`,
        },
        options,
      );
      return {
        id: result.id,
      };
    });
  } catch (error) {
    if (error instanceof db.Sequelize.UniqueConstraintError) throw new ConflictError('Итог уже опубликован');
    throw error;
  }
}

export async function listNotices({ groupId, userId }) {
  const rows = await rStudentNotices.list({
    groupId,
    userId,
  });
  return rows.map(({ id, body, readAt, createdAt, targetKind, targetId }) => ({
    id,
    body,
    ...(targetKind && targetId ? {
      target: {
        kind: targetKind,
        id: targetId,
      },
    } : {}),
    readAt,
    createdAt,
  }));
}

export async function readNotice({ groupId, userId }, { id }) {
  const [count] = await rStudentNotices.update({
    where: {
      groupId,
      userId,
      id,
      readAt: null,
    },
    values: {
      readAt: new Date(),
    },
  });
  if (count) {
    signalNotices({
      groupId,
      userId,
    });
  }
  return {
    count,
  };
}
