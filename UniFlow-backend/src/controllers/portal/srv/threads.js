import db from '#db';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '#errors';
import { rAcademicAssignments,
  rAcademicCourses,
  rAcademicGrades,
  rStudentNotices,
  rStudentThreads,
  rThreadMessages,
  rUserGroupMemberships } from '#repos';
import { assertStudent, assertTeacher, getGroupRole } from '#services/groupAccess.js';

function visible(thread, { role, userId }) {
  if (role !== 'teacher') return thread.userId === userId;
  return thread.teacherId === null || thread.teacherId === userId;
}

export async function listThreads(actor) {
  const rows = await rStudentThreads.list({
    groupId: actor.groupId,
    userId: actor.role === 'teacher' ? undefined : actor.userId,
  });
  const threads = rows.filter((t) => visible(t, actor));
  const messages = threads.length ? await rThreadMessages.list({
    threadId: threads.map((t) => t.id),
  }) : [];
  messages.reverse();
  return threads.map(({ id, title, status, userId, gradeId, assignmentId }) => ({
    id,
    title,
    status,
    userId,
    gradeId,
    assignmentId,
    messages: messages
      .filter((m) => m.threadId === id)
      .map(({ userId: authorId, body, createdAt }) => ({
        authorId,
        body,
        createdAt,
      })),
  }));
}

async function append(actor, thread, body, options) {
  const { groupId, userId } = actor;
  const message = await rThreadMessages.create({
    threadId: thread.id,
    userId,
    body,
  }, options);
  let recipients;
  if (actor.role === 'teacher') recipients = [thread.userId];
  else if (thread.teacherId) recipients = [thread.teacherId];
  else {
    const teachers = await rUserGroupMemberships.list({
      groupId,
      role: 'teacher',
      status: 'active',
    }, options);
    recipients = teachers.map((m) => m.userId);
  }
  if (!recipients.length) throw new ConflictError('Нет доступных преподавателей');
  for (const recipient of recipients) {
    await rStudentNotices.create(
      {
        groupId,
        userId: recipient,
        body: `Обращение №${thread.id} · ${thread.title} · ${thread.status === 'open' ? 'Новое сообщение' : 'Есть решение'}`,
      },
      options,
    );
  }
  return {
    id: message.id,
  };
}

async function open(actor, fields, body) {
  try {
    return await db.sequelize.transaction(async (transaction) => {
      const options = {
        sequelizeOptions: {
          transaction,
        },
      };
      const thread = await rStudentThreads.create(
        {
          groupId: actor.groupId,
          userId: actor.userId,
          status: 'open',
          ...fields,
        },
        options,
      );
      await append(actor, thread, body, options);
      return {
        id: thread.id,
      };
    });
  } catch (error) {
    if (error instanceof db.Sequelize.UniqueConstraintError) throw new ConflictError('Апелляция уже подана');
    throw error;
  }
}

export function contactSupport(actor, { title, body }) {
  assertStudent(actor.role);
  return open(actor, {
    title,
  }, body);
}

export async function appeal(actor, { assignmentId, gradeId, body }) {
  assertStudent(actor.role);
  const assignment = await rAcademicAssignments.get(assignmentId);
  if (assignment.groupCode !== actor.groupCode) throw new ForbiddenError();
  const grades = await rAcademicGrades.list({
    assignmentId,
    userId: actor.userId,
  });
  const grade = grades.find((g) => g.id === gradeId);
  if (!grade) throw new NotFoundError('Оценка не найдена');
  const course = await rAcademicCourses.get(assignment.courseId);
  assertTeacher(await getGroupRole({
    groupCode: actor.groupCode,
    userId: course.teacherUserId,
  }));
  const result = grade.score ?? (grade.outcome === 'passed' ? 'Зачёт' : 'Незачёт');
  return open(
    actor,
    {
      title: `${assignment.title.slice(0, 200)} · ${result}`,
      assignmentId,
      gradeId,
      teacherId: course.teacherUserId,
    },
    body,
  );
}

export async function reply(actor, { threadId, body, decision }) {
  return db.sequelize.transaction(async (transaction) => {
    const options = {
      sequelizeOptions: {
        transaction,
        lock: transaction.LOCK.UPDATE,
      },
    };
    const thread = await rStudentThreads.find({
      id: threadId,
      groupId: actor.groupId,
    }, options);
    if (!thread || !visible(thread, actor)) throw new NotFoundError();
    if (decision) assertTeacher(actor.role);
    if (thread.status !== 'open') throw new ConflictError('Обращение завершено');
    if (decision) {
      const allowed = thread.gradeId ? ['accepted', 'rejected'] : ['closed'];
      if (!allowed.includes(decision)) throw new ValidationError('Неверное решение');
      await rStudentThreads.update({
        where: {
          id: threadId,
        },
        values: {
          status: decision,
        },
      }, options);
      thread.status = decision;
    }
    return append(actor, thread, body, options);
  });
}
