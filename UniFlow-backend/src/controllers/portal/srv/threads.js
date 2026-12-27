import notify from '#services/studentNotice.js';
import db from '#db';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '#errors';
import {
  rAcademicAssignments,
  rAcademicCourses,
  rAcademicGrades,
  rFaqArticles,
  rGradeConfirmations,
  rStudentThreads,
  rThreadMessages,
  rUserGroupMemberships,
  rUsers,
} from '#repos';
import { assertStudent, assertTeacher, getGroupRole } from '#services/groupAccess.js';

function visible(thread, { role, userId }) {
  if (role !== 'teacher') return thread.userId === userId;
  return thread.teacherId === null || thread.teacherId === userId;
}

export async function directory() {
  const [categories, articles] = await Promise.all([rFaqArticles.categories(), rFaqArticles.list()]);
  return { categories: categories.map(row => row.name), articles };
}

export async function download(actor, _, { messageId, fileIndex }) {
  const message = await rThreadMessages.find(Number(messageId));
  if (!message) throw new NotFoundError();
  const thread = await rStudentThreads.find({ id: message.threadId, groupId: actor.groupId });
  if (!thread || !visible(thread, actor)) throw new NotFoundError();
  const content = message.fileData?.[Number(fileIndex)];
  if (!content) throw new NotFoundError();
  return { content };
}

function attachments(files = []) {
  let total = 0;
  for (const { name, content } of files) {
    const bytes = Buffer.from(content, 'base64');
    total += bytes.length;
    const valid =
      (/\.pdf$/i.test(name) && bytes.toString('hex', 0, 5) === '255044462d') ||
      (/\.png$/i.test(name) && bytes.toString('hex', 0, 8) === '89504e470d0a1a0a') ||
      (/\.jpe?g$/i.test(name) && bytes.toString('hex', 0, 3) === 'ffd8ff');
    if (!valid || /[\\/\x00-\x1f\u202a-\u202e]/.test(name) || bytes.toString('base64') !== content) {
      throw new ValidationError('Проверьте имя и формат файла. Допустимы PDF, PNG и JPEG');
    }
    if (total > 2097152) throw new ValidationError('Размер вложений превышает 2 МиБ');
  }
  return { attachments: files.map((file) => file.name), fileData: files.map((file) => file.content) };
}

function displayStage(thread, messages) {
  if (thread.stage) return thread.stage;
  if (thread.status === 'accepted') return 'resolved';
  if (thread.status !== 'open') return 'closed';
  if (messages.at(-1)?.authorId !== thread.userId) return 'waiting';
  return messages.length > 1 ? 'progress' : 'new';
}

export async function listThreads(actor) {
  const rows = await rStudentThreads.list({
    groupId: actor.groupId,
    userId: actor.role === 'teacher' ? undefined : actor.userId,
  });
  const threads = rows.filter((t) => visible(t, actor));
  const messages = threads.length
    ? await rThreadMessages.list({
        threadId: threads.map((t) => t.id),
      })
    : [];
  const ids = [...new Set(threads.map((thread) => thread.teacherId).filter(Boolean))];
  const staff = ids.length ? await rUsers.listNames({ ids }) : [];
  const teachers = new Map(staff.map((person) => [
    person.id, [person.lastName, person.firstName, person.middleName].filter(Boolean).join(' '),
  ]));
  const groupQueue = 'Служба поддержки ВятГУ · преподаватели группы';
  let ownQueue = groupQueue;
  if (actor.role === 'teacher' && threads.some((t) => !t.teacherId && t.userId === actor.userId && t.status === 'open')) {
    const active = await rUserGroupMemberships.list({
      groupId: actor.groupId,
      role: 'teacher',
      status: 'active',
    });
    if (!active.some((m) => m.userId !== actor.userId)) {
      ownQueue = 'В очереди группы · для ответа нужен другой преподаватель';
    }
  }
  const conversations = new Map(threads.map((thread) => [thread.id, []]));
  for (const message of messages.reverse()) {
    conversations.get(message.threadId).push({
      id: message.id,
      authorId: message.userId,
      body: message.body,
      createdAt: message.createdAt,
      attachments: message.attachments ?? [],
    });
  }
  return threads.map((thread) => {
    const { id, title, status, userId, gradeId, assignmentId, category } = thread;
    const conversation = conversations.get(id);
    const queue = userId === actor.userId && status === 'open' ? ownQueue : groupQueue;
    return {
      id,
      title,
      status,
      userId,
      gradeId,
      assignmentId,
      category,
      responsible: thread.teacherId
        ? teachers.get(thread.teacherId) || 'Преподаватель курса'
        : queue,
      stage: displayStage(thread, conversation),
      messages: conversation,
    };
  });
}

async function append(actor, thread, body, options, files) {
  const { groupId, userId } = actor;
  const message = await rThreadMessages.create(
    {
      ...attachments(files),
      threadId: thread.id,
      userId,
      body,
    },
    options,
  );
  let recipients;
  if (actor.userId !== thread.userId) recipients = [thread.userId];
  else if (thread.teacherId) recipients = [thread.teacherId];
  else {
    const teachers = await rUserGroupMemberships.list(
      {
        groupId,
        role: 'teacher',
        status: 'active',
      },
      options,
    );
    recipients = teachers.map((m) => m.userId).filter((id) => id !== thread.userId);
  }
  // A teacher's own request stays in the group queue until a colleague can respond.
  const ownQueueRequest = actor.role === 'teacher' && userId === thread.userId && !thread.teacherId;
  if (!recipients.length && !ownQueueRequest) throw new ConflictError('Нет доступных преподавателей');
  for (const recipient of recipients) {
    await notify('support',
      {
        groupId,
        userId: recipient,
        targetKind: 'thread',
        targetId: thread.id,
        body: `Обращение №${thread.id} · ${thread.title} · ${thread.status === 'open' ? 'Новое сообщение' : 'Есть решение'}`,
      },
      options,
    );
  }
  return {
    id: message.id,
  };
}

async function open(actor, fields, body, files) {
  try {
    return await db.sequelize.transaction(async (transaction) => {
      const options = {
        sequelizeOptions: {
          transaction,
        },
      };
      if (
        fields.gradeId &&
        (await lockGradeOwner(actor, fields.gradeId, {
          sequelizeOptions: { transaction, lock: transaction.LOCK.UPDATE },
        }))
      )
        throw new ConflictError('Результат уже подтверждён');
      const thread = await rStudentThreads.create(
        {
          groupId: actor.groupId,
          userId: actor.userId,
          status: 'open',
          ...fields,
        },
        options,
      );
      await append(actor, thread, body, options, files);
      return {
        id: thread.id,
      };
    });
  } catch (error) {
    if (error instanceof db.Sequelize.UniqueConstraintError) throw new ConflictError('Апелляция уже подана');
    throw error;
  }
}

export function contactSupport(actor, { title, body, category, files }) {
  if (actor.role !== 'teacher') assertStudent(actor.role);
  return open(
    actor,
    {
      title,
      category,
    },
    body,
    files,
  );
}

async function gradeContext(actor, assignmentId, gradeId) {
  assertStudent(actor.role);
  const assignment = await rAcademicAssignments.get(assignmentId);
  if (assignment.groupCode !== actor.groupCode) throw new ForbiddenError();
  const grades = await rAcademicGrades.list({
    assignmentId,
    userId: actor.userId,
  });
  const grade = grades.find((g) => g.id === gradeId);
  if (!grade) throw new NotFoundError('Оценка не найдена');
  return { assignment, grade };
}

async function lockGradeOwner(actor, gradeId, options) {
  const membership = await rUserGroupMemberships.find(
    {
      userId: actor.userId,
      groupId: actor.groupId,
      status: 'active',
    },
    options,
  );
  if (!membership) throw new ForbiddenError();
  assertStudent(membership.role);
  const confirmations = await rGradeConfirmations.list(actor, options);
  return confirmations.some((row) => row.gradeId === gradeId);
}

export async function listConfirmations(actor) {
  assertStudent(actor.role);
  const rows = await rGradeConfirmations.list(actor);
  return rows.map((row) => row.gradeId);
}

export async function confirmGrade(actor, { assignmentId, gradeId }) {
  await gradeContext(actor, assignmentId, gradeId);
  return db.sequelize.transaction(async (transaction) => {
    const options = { sequelizeOptions: { transaction, lock: transaction.LOCK.UPDATE } };
    if (await lockGradeOwner(actor, gradeId, options)) return { id: gradeId };
    const appealThread = await rStudentThreads.find({ gradeId, userId: actor.userId }, options);
    if (appealThread) throw new ConflictError('По этой оценке уже подана апелляция');
    await rGradeConfirmations.create(
      { assignmentId, gradeId, userId: actor.userId, groupId: actor.groupId },
      options,
    );
    return { id: gradeId };
  });
}

export async function appeal(actor, { assignmentId, gradeId, body, title, files }) {
  const { assignment, grade } = await gradeContext(actor, assignmentId, gradeId);
  const course = await rAcademicCourses.get(assignment.courseId);
  assertTeacher(
    await getGroupRole({
      groupCode: actor.groupCode,
      userId: course.teacherUserId,
    }),
  );
  const result = grade.score ?? (grade.outcome === 'passed' ? 'Зачёт' : 'Незачёт');
  return open(
    actor,
    {
      category: 'Оценки',
      title: title ?? `${assignment.title.slice(0, 200)} · ${result}`,
      assignmentId,
      gradeId,
      teacherId: course.teacherUserId,
    },
    body,
    files,
  );
}

export async function reply(actor, { threadId, body, decision, stage, files }) {
  return db.sequelize.transaction(async (transaction) => {
    const options = {
      sequelizeOptions: {
        transaction,
        lock: transaction.LOCK.UPDATE,
      },
    };
    const thread = await rStudentThreads.find(
      {
        id: threadId,
        groupId: actor.groupId,
      },
      options,
    );
    if (!thread || !visible(thread, actor)) throw new NotFoundError();
    const author = thread.userId === actor.userId;
    if (decision || stage) {
      assertTeacher(actor.role);
      if (author) throw new ForbiddenError('Автор не может менять статус своего обращения');
    }
    if (thread.status !== 'open') throw new ConflictError('Обращение завершено');
    if (decision && stage) throw new ValidationError('Выберите одно действие');
    if (decision && !(thread.gradeId ? ['accepted', 'rejected'] : ['closed']).includes(decision)) {
      throw new ValidationError('Неверное решение');
    }
    if (stage === 'resolved' && thread.gradeId) throw new ValidationError('Укажите решение по апелляции');
    const status = decision ?? (stage === 'resolved' ? 'closed' : 'open');
    let nextStage = stage ?? (author ? 'progress' : 'waiting');
    if (decision) nextStage = decision === 'accepted' ? 'resolved' : 'closed';
    await rStudentThreads.update(
      {
        where: { id: threadId },
        values: { status, stage: nextStage },
      },
      options,
    );
    thread.status = status;
    return append(actor, thread, body, options, files);
  });
}
