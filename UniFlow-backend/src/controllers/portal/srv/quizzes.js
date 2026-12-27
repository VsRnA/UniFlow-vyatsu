import notify from '#services/studentNotice.js';
import db from '#db';
import { ConflictError, NotFoundError, ValidationError } from '#errors';
import { rQuizzes, rQuizAttempts, rUserGroupMemberships } from '#repos';
import { assertStudent, assertTeacher } from '#services/groupAccess.js';

function validAnswer(question, answer) {
  const validIndex = (index) => Number.isInteger(index)
    && index >= 0 && index < question.choices.length;
  switch (question.kind ?? 'single') {
    case 'single': return validIndex(answer);
    case 'multiple':
      return Array.isArray(answer) && answer.length > 0
        && new Set(answer).size === answer.length && answer.every(validIndex);
    case 'text': return typeof answer === 'string' && answer.trim().length > 0;
    case 'number':
      return typeof answer === 'string' && /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(answer.trim())
        && Number.isFinite(Number(answer.replace(',', '.')));
    default: return false;
  }
}

function passed(question, answer) {
  if (!validAnswer(question, answer)) return false;
  const { correct } = question;
  if (question.kind === 'multiple') {
    return correct.length === answer.length && correct.every((value) => answer.includes(value));
  }
  if (question.kind === 'text') return answer.trim() === correct.trim();
  if (question.kind === 'number') return Number(answer.replace(',', '.')) === Number(correct.replace(',', '.'));
  return answer === correct;
}

function grade(questions, answers) {
  return questions.filter((question, index) => passed(question, answers?.[index])).length;
}

export async function publishQuiz({ groupId, userId, role }, {
  title, minutes, questions, subject, opensAt, dueAt, training, maxAttempts, allowReview, passScore,
}) {
  assertTeacher(role);
  const earliest = opensAt ? Math.max(Date.now(), Date.parse(opensAt)) : Date.now();
  if (dueAt && Date.parse(dueAt) <= earliest) {
    throw new ValidationError('Срок сдачи должен быть позже открытия теста и текущего времени');
  }
  if (!minutes && !dueAt) throw new ValidationError('Без таймера укажите срок сдачи');
  if (passScore > questions.length) throw new ValidationError('Проходной балл превышает число вопросов');
  for (const question of questions) {
    const { choices, correct, kind } = question;
    const free = kind === 'text' || kind === 'number';
    if ((free ? choices.length !== 0 : choices.length < 2)
      || new Set(choices).size !== choices.length || !validAnswer(question, correct)) {
      throw new ValidationError('Проверьте тип вопроса, варианты и правильный ответ');
    }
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
      maxAttempts,
      allowReview,
      passScore,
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
      await notify(
        'tasks',
        members.map((member) => ({
          groupId,
          userId: member.userId,
          targetKind: 'quiz',
          targetId: quiz.id,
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
  return quizzes.map((quiz) => {
    const {
      id, title, minutes, questions, subject, opensAt, dueAt, training, allowReview, passScore,
    } = quiz;
    const maxAttempts = quiz.maxAttempts ?? 1;
    const rows = attempts.filter((a) => a.quizId === id);
    const active = !teacher && rows.find((a) => a.score === null && a.deadline > serverTime);
    const canReview = !teacher && allowReview && !active && (training
      || rows.length >= maxAttempts || (dueAt && dueAt <= serverTime));
    const visible = questions.map(({ prompt, choices, kind = 'single' }) => ({
      prompt,
      choices,
      kind,
    }));
    return {
      id,
      title,
      subject,
      opensAt,
      dueAt,
      training,
      minutes,
      maxAttempts,
      allowReview,
      passScore,
      total: questions.length,
      serverTime,
      ...(active && active.answers ? {
        savedAnswers: active.answers,
      } : {}),
      attempts: rows.map((row) => {
        const { deadline, answers } = row;
        // Late submissions never count. Expired attempts use only server-confirmed answers.
        const expired = row.score === null && deadline <= serverTime;
        const score = expired ? grade(questions, answers) : row.score;
        const result = {
          id: row.id,
          userId: row.userId,
          deadline,
          score,
        };
        if (score !== null) result.gradedAt = expired ? deadline : row.updatedAt;
        if (canReview && score !== null) {
          result.review = visible.map((question, index) => ({
            ...question,
            answer: answers?.[index] ?? null,
            correct: questions[index].correct,
            passed: passed(questions[index], answers?.[index]),
          }));
        }
        return result;
      }),
      questions: teacher || active ? visible : [],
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
    if (previous && previous.score === null && previous.deadline > Date.now()) {
      return {
        id: previous.id,
      };
    }
    const now = Date.now();
    if (quiz.opensAt && quiz.opensAt > now) throw new ConflictError('Тест ещё не открыт');
    if (quiz.dueAt && quiz.dueAt <= now) throw new ConflictError('Срок сдачи теста истёк');
    const ordinal = previous ? (previous.ordinal ?? 1) + 1 : 1;
    if (!quiz.training && ordinal > (quiz.maxAttempts ?? 1)) throw new ConflictError('Попытки закончились');
    const deadline = quiz.minutes ? now + quiz.minutes * 60000 : quiz.dueAt.getTime();
    const attempt = await rQuizAttempts.create(
      {
        quizId,
        userId,
        ordinal,
        deadline: new Date(Math.min(deadline, quiz.dueAt?.getTime() ?? deadline)),
      },
      options,
    );
    return {
      id: attempt.id,
    };
  });
}

async function withActiveAttempt(actor, { quizId, attemptId }, write, finish = false) {
  const { groupId, role, userId } = actor;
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
    if (!attempt || (attemptId === undefined ? attempt.ordinal > 1 : attemptId !== attempt.id)) {
      throw new ConflictError('Попытка недоступна');
    }
    if (finish && attempt.score !== null && attemptId === attempt.id) {
      return {
        id: attempt.id,
      };
    }
    if (attempt.score !== null || attempt.deadline <= new Date()) {
      throw new ConflictError('Попытка недоступна или время истекло');
    }
    return write({
      quiz,
      attempt,
      options,
    });
  });
}

export async function saveAnswer(actor, input) {
  const { questionIndex, choiceIndex, answer = choiceIndex } = input;
  return withActiveAttempt(actor, input, async ({ quiz, attempt, options }) => {
    const question = quiz.questions[questionIndex];
    if (!question || (answer !== null && !validAnswer(question, answer))) {
      throw new ValidationError('Проверьте вопрос и формат ответа');
    }
    const answers = quiz.questions.map((_, index) => attempt.answers?.[index] ?? null);
    answers[questionIndex] = answer;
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

export async function finishQuiz(actor, input) {
  const { answers } = input;
  return withActiveAttempt(actor, input, async ({ quiz, attempt, options }) => {
    const { groupId, userId } = actor;
    const { questions } = quiz;
    const invalid = (question, index) => !validAnswer(question, answers[index]);
    if (answers.length !== questions.length || questions.some(invalid)) {
      throw new ValidationError('Ответьте на каждый вопрос');
    }
    const score = grade(questions, answers);
    await rQuizAttempts.update({
      where: {
        id: attempt.id,
      },
      values: {
        score,
        answers,
      },
    }, options);
    if (!quiz.training) {
      await notify('reviews', {
        groupId,
        userId,
        targetKind: 'quiz',
        targetId: quiz.id,
        body: `Тест «${quiz.title}» — ${score} из ${questions.length}`,
      }, options);
    }
    return {
      id: attempt.id,
    };
  }, true);
}
