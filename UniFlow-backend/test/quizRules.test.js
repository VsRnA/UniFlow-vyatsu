import test from 'node:test';
import assert from 'node:assert/strict';
import db from '#db';
import { Op } from 'sequelize';
import { listQuizzes, startQuiz, saveAnswer, finishQuiz, publishQuiz } from '#controllers/portal/srv/quizzes.js';
import routes from '../src/routes/assistant.js';
import { loadOpenapiRoutes, validateRequest } from '../src/lib/openapi.js';

const student = {
  userId: 7,
  role: 'student',
  groupId: 4,
};
const teacher = {
  userId: 1,
  role: 'teacher',
  groupId: 4,
};
const questions = [
  {
    prompt: 'A',
    choices: ['A', 'B'],
    correct: 0,
  },
  {
    prompt: 'B',
    kind: 'multiple',
    choices: ['A', 'B', 'C'],
    correct: [0, 2],
  },
  {
    prompt: 'C',
    kind: 'text',
    choices: [],
    correct: 'АБВ',
  },
  {
    prompt: 'D',
    kind: 'number',
    choices: [],
    correct: '1.50',
  },
];
const answers = [0, [2, 0], 'АБВ', '1,5'];
const command = {
  quizId: 5,
};

function setup(t) {
  const quiz = {
    id: 5,
    maxAttempts: 2,
    minutes: 5,
    questions,
    allowReview: true,
  };
  const transaction = {
    LOCK: {
      UPDATE: 'UPDATE',
    },
    afterCommit() {},
  };
  const rows = [];
  t.mock.method(db.sequelize, 'transaction', async (work) => work(transaction));
  t.mock.method(db.Quiz, 'findOne', async () => quiz);
  t.mock.method(db.Quiz, 'findAll', async () => [quiz]);
  t.mock.method(db.QuizAttempt, 'findOne', async () => rows[0]);
  t.mock.method(db.QuizAttempt, 'findAll', async () => rows);
  t.mock.method(db.QuizAttempt, 'create', async (values) => {
    rows.unshift({
      id: rows.length + 1,
      score: null,
      ...values,
    });
    return rows[0];
  });
  t.mock.method(db.QuizAttempt, 'update', async (values, { where }) => {
    Object.assign(rows.find((row) => row.id === where.id), values);
  });
  const notices = t.mock.method(db.StudentNotice, 'create', async () => ({}));
  return {
    quiz,
    rows,
    notices,
  };
}

test('Валидация API принимает четыре типа и старую форму выбора, отсекает лишний ключ и повтор', async () => {
  const operations = await loadOpenapiRoutes('src/docs/openapi.yml');
  function validate(operationId, payload) {
    return validateRequest(
      {
        params: {
          groupId: '4',
        },
        headers: {
          'content-type': 'application/json',
        },
        payload,
      },
      operations.find((entry) => entry.operationId === operationId),
    );
  }
  validate('portalPublishQuiz', {
    title: 'Тест',
    minutes: 5,
    questions,
    maxAttempts: 2,
    passScore: 3,
    allowReview: true,
  });
  validate('portalFinishQuiz', {
    ...command,
    attemptId: 5,
    answers,
  });
  const save = (fields) => validate('portalSaveAnswer', {
    ...command,
    questionIndex: 0,
    ...fields,
  });
  save({
    choiceIndex: 0,
  });
  for (const answer of [...answers, null]) {
    save({
      answer,
    });
  }
  assert.throws(() => save({}));
  assert.throws(() => save({
    choiceIndex: 0,
    answer: 'A',
  }));
  assert.throws(() => save({
    answer: [1, 1],
  }));
  assert.throws(() => save({
    answer: 'A',
    userId: 12,
  }));
});

test('Запуск идемпотентен, лимит и доступ к разбору проверяются на сервере', async (t) => {
  const { quiz, rows, notices } = setup(t);
  await assert.rejects(startQuiz(teacher, command));
  quiz.opensAt = new Date(Date.now() + 100000);
  await assert.rejects(startQuiz(student, command), /не открыт/);
  quiz.opensAt = null;
  quiz.dueAt = new Date(Date.now() + 100000);
  await startQuiz(student, command);
  assert.deepEqual(rows[0].deadline, quiz.dueAt);
  await startQuiz(student, command);
  assert.equal(rows.length, 1);
  const first = {
    ...command,
    attemptId: 1,
  };
  await assert.rejects(saveAnswer(student, {
    ...first,
    questionIndex: 1,
    answer: [1, 1],
  }));
  await assert.rejects(saveAnswer(student, {
    ...first,
    questionIndex: 3,
    answer: 'NaN',
  }));
  for (const [questionIndex, answer] of answers.entries()) {
    await saveAnswer(student, {
      ...first,
      questionIndex,
      answer,
    });
  }
  const [active] = await listQuizzes(student);
  assert.deepEqual(active.savedAnswers, answers);
  assert.equal(active.questions[0].correct, undefined);
  await assert.rejects(finishQuiz(student, {
    ...first,
    answers: [0],
  }));
  await finishQuiz(student, {
    ...first,
    answers,
  });
  await finishQuiz(student, {
    ...first,
    answers,
  });
  assert.equal(notices.mock.callCount(), 1);
  assert.equal(rows[0].score, 4);
  assert.equal((await listQuizzes(student))[0].attempts[0].review, undefined);
  await startQuiz(student, command);
  await assert.rejects(saveAnswer(student, {
    ...first,
    questionIndex: 0,
    answer: 0,
  }));
  await assert.rejects(finishQuiz(student, {
    ...first,
    answers,
  }));
  assert.equal(rows[0].score, null);
  await finishQuiz(student, {
    ...command,
    attemptId: 2,
    answers: [1, [1], 'A', '1'],
  });
  await assert.rejects(startQuiz(student, command), /Попытки закончились/);
  const [graded] = await listQuizzes(student);
  assert.deepEqual(graded.attempts.map((row) => row.score), [0, 4]);
  assert.equal(graded.attempts[0].review[0].correct, 0);
  assert.equal((await listQuizzes(teacher))[0].attempts[0].review, undefined);
  quiz.allowReview = false;
  assert.equal((await listQuizzes(student))[0].attempts[0].review, undefined);
});

test('Без таймера используется дедлайн, после него засчитываются только сохранённые ответы', async (t) => {
  const { quiz, rows } = setup(t);
  quiz.minutes = 0;
  await assert.rejects(publishQuiz(teacher, quiz), /укажите срок сдачи/);
  quiz.dueAt = new Date(Date.now() + 50000);
  await startQuiz(student, command);
  assert.deepEqual(rows[0].deadline, quiz.dueAt);
  await saveAnswer(student, {
    ...command,
    questionIndex: 0,
    choiceIndex: 0,
  });
  rows[0].deadline = new Date(Date.now() - 1);
  await assert.rejects(saveAnswer(student, {
    ...command,
    questionIndex: 2,
    answer: 'A',
  }));
  await assert.rejects(finishQuiz(student, {
    ...command,
    answers,
  }));
  const [expired] = await listQuizzes(student);
  assert.equal(expired.attempts[0].score, 1);
  assert.equal(expired.questions.length, 0);
});

test('Тренировка допускает повтор без оценочного уведомления', async (t) => {
  const { quiz, notices } = setup(t);
  quiz.training = true;
  quiz.maxAttempts = 1;
  await startQuiz(student, command);
  await finishQuiz(student, {
    ...command,
    answers,
  });
  assert.equal(notices.mock.callCount(), 0);
  assert.equal((await startQuiz(student, command)).id, 2);
});

test('Каждый маршрут ИИ отклоняет запрос до обращения к провайдеру', async (t) => {
  t.mock.method(db.QuizAttempt, 'findOne', async ({ where }) => {
    assert.equal(where.userId, 7);
    assert.equal(where.score, null);
    assert.ok(where.deadline[Op.gt] instanceof Date);
    return {
      id: 1,
    };
  });
  for (const route of routes) {
    await assert.rejects(route.handler({
      context: {
        user: {
          id: 7,
        },
      },
    }), /Помощник на паузе/);
  }
});
