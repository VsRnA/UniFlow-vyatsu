import notify from '#services/studentNotice.js';
import db from '#db';
import { ConflictError, NotFoundError, ValidationError } from '#errors';
import { rQuizzes, rQuizAttempts, rUserGroupMemberships } from '#repos';
import { assertStudent, assertTeacher } from '#services/groupAccess.js';

export async function publishQuiz({ groupId, userId, role }, { title, minutes, questions, subject, opensAt, dueAt, training }) {
  assertTeacher(role);
  if (dueAt && Date.parse(dueAt) <= (opensAt ? Math.max(Date.now(), Date.parse(opensAt)) : Date.now())) {
    throw new ValidationError('Срок сдачи должен быть позже открытия теста и текущего времени');
  }
  const invalid = ({ correct, choices }) => (
    correct >= choices.length || new Set(choices).size !== choices.length
  );
  if (questions.some(invalid)) {
    throw new ValidationError('Проверьте варианты и номер правильного ответа');
  }
  return db.sequelize.transaction(async (transaction) => {
    const options = {
      sequelizeOptions: {
        transaction,
      },
    };
    const quiz = await rQuizzes.create({
      groupId,
      teacherId: userId,
      title,
      subject,
      opensAt,
      dueAt,
      training,
      minutes,
      questions,
    }, options);
    const members = await rUserGroupMemberships.list(
      {
        groupId,
        status: 'active',
        role: ['student', 'leader'],
      },
      options,
    );
    if (members.length) {
      await notify('tasks',
        members.map((member) => ({
          groupId,
          userId: member.userId,
          body: `Новый тест · ${title}`,
        })),
        options,
      );
    }
    return {
      id: quiz.id,
    };
  });
}

export async function listQuizzes({ groupId, userId, role }) {
  const teacher = role === 'teacher';
  const quizzes = await rQuizzes.list({
    groupId,
    teacherId: teacher ? userId : undefined,
  });
  const attempts = quizzes.length
    ? await rQuizAttempts.list({
      quizId: quizzes.map((q) => q.id),
      userId: teacher ? undefined : userId,
    })
    : [];
  const serverTime = new Date();
  return quizzes.map(({ id, title, minutes, questions, subject, opensAt, dueAt, training }) => {
    const rows = attempts.filter((a) => a.quizId === id);
    const active = !teacher && rows.some((a) => a.score === null && a.deadline > serverTime);
    return {
      id,
      title,
      subject,
      opensAt,
      dueAt,
      training,
      minutes,
      total: questions.length,
      serverTime,
      ...(active && rows[0].answers ? {
        savedAnswers: rows[0].answers,
      } : {}),
      attempts: rows.map(({ userId: studentId, deadline, score, updatedAt }) => ({
        userId: studentId,
        deadline,
        ...(score !== null && { gradedAt: updatedAt }),
        score,
      })),
      questions: teacher || active ? questions.map(({ prompt, choices }) => ({
        prompt,
        choices,
      })) : [],
    };
  });
}

export async function startQuiz({ groupId, role, userId }, { quizId }) {
  assertStudent(role);
  return db.sequelize.transaction(async (transaction) => {
    const options = {
      sequelizeOptions: {
        transaction,
        lock: transaction.LOCK.UPDATE,
      },
    };
    const quiz = await rQuizzes.find({
      groupId,
      id: quizId,
    }, options);
    if (!quiz) throw new NotFoundError();
    const previous = await rQuizAttempts.find({
      quizId,
      userId,
    }, options);
    if (previous) {
      return {
        id: previous.id,
      };
    }
    const now = Date.now();
    if (quiz.opensAt && quiz.opensAt > now) throw new ConflictError('Тест ещё не открыт');
    if (quiz.dueAt && quiz.dueAt <= now) throw new ConflictError('Срок сдачи теста истёк');
    const deadline = now + quiz.minutes * 60000;
    const attempt = await rQuizAttempts.create(
      {
        quizId,
        userId,
        deadline: new Date(Math.min(deadline, quiz.dueAt?.getTime() ?? deadline)),
      },
      options,
    );
    return {
      id: attempt.id,
    };
  });
}

async function withActiveAttempt({ groupId, role, userId }, quizId, write) {
  assertStudent(role);
  const quiz = await rQuizzes.find({
    id: quizId,
    groupId,
  });
  if (!quiz) throw new NotFoundError();
  return db.sequelize.transaction(async (transaction) => {
    const options = {
      sequelizeOptions: {
        transaction,
      },
    };
    const attempt = await rQuizAttempts.find(
      {
        quizId,
        userId,
      },
      {
        sequelizeOptions: {
          transaction,
          lock: transaction.LOCK.UPDATE,
        },
      },
    );
    if (!attempt || attempt.score !== null || attempt.deadline <= new Date()) {
      throw new ConflictError('Попытка недоступна или время истекло');
    }
    return write({
      quiz,
      attempt,
      options,
    });
  });
}

export async function saveAnswer(actor, { quizId, questionIndex, choiceIndex }) {
  return withActiveAttempt(actor, quizId, async ({ quiz, attempt, options }) => {
    const question = quiz.questions[questionIndex];
    if (!question || choiceIndex >= question.choices.length) {
      throw new ValidationError('Вопрос или вариант ответа не найден');
    }
    const answers = quiz.questions.map((_, index) => attempt.answers?.[index] ?? null);
    answers[questionIndex] = choiceIndex;
    await rQuizAttempts.update({
      where: {
        id: attempt.id,
      },
      values: {
        answers,
      },
    }, options);
    return {
      id: attempt.id,
    };
  });
}

export async function finishQuiz(actor, { quizId, answers }) {
  return withActiveAttempt(actor, quizId, async ({ quiz, attempt, options }) => {
    const { groupId, userId } = actor;
    const { questions } = quiz;
    if (dueAt && Date.parse(dueAt) <= (opensAt ? Math.max(Date.now(), Date.parse(opensAt)) : Date.now())) {
    throw new ValidationError('Срок сдачи должен быть позже открытия теста и текущего времени');
  }
  const invalid = (q, i) => answers[i] >= q.choices.length;
    if (answers.length !== questions.length || questions.some(invalid)) {
      throw new ValidationError('Выберите один ответ на каждый вопрос');
    }
    const score = questions.filter((q, i) => answers[i] === q.correct).length;
    await rQuizAttempts.update({
      where: {
        id: attempt.id,
      },
      values: {
        score,
        answers,
      },
    }, options);
    await notify('reviews',
      {
        groupId,
        userId,
        body: `Тест «${quiz.title}» — ${score} из ${questions.length}`,
      },
      options,
    );
    return {
      id: attempt.id,
    };
  });
}
