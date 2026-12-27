import test from 'node:test';
import assert from 'node:assert/strict';
import db from '#db';
import { saveAnswer, listQuizzes, finishQuiz } from '#controllers/portal/srv/quizzes.js';

test('Сохранение ответа, восстановление и блокировка завершённой попытки', async (t) => {
  const actor = {
    userId: 7,
    role: 'student',
    groupId: 2,
  };
  const question = {
    prompt: 'Вопрос',
    choices: ['А', 'Б'],
    correct: 0,
  };
  const quiz = {
    id: 3,
    questions: [question, question],
  };
  const attempt = {
    id: 5,
    quizId: 3,
    userId: 7,
    score: null,
    deadline: new Date(Date.now() + 60000),
  };
  const transaction = {
    afterCommit() {},
    LOCK: {
      UPDATE: 'UPDATE',
    },
  };
  t.mock.method(db.sequelize, 'transaction', async (write) => write(transaction));
  t.mock.method(db.Quiz, 'findOne', async ({ where }) => {
    assert.deepEqual(where, {
      id: 3,
      groupId: 2,
    });
    return quiz;
  });
  t.mock.method(db.Quiz, 'findAll', async () => [quiz]);
  t.mock.method(db.QuizAttempt, 'findOne', async ({ where, lock }) => {
    assert.deepEqual(where, {
      quizId: 3,
      userId: 7,
    });
    assert.equal(lock, 'UPDATE');
    return attempt;
  });
  t.mock.method(db.QuizAttempt, 'findAll', async () => [attempt]);
  t.mock.method(db.QuizAttempt, 'update', async (values, options) => {
    assert.equal(options.transaction, transaction);
    assert.deepEqual(options.where, {
      id: 5,
    });
    Object.assign(attempt, values);
    return [1];
  });
  t.mock.method(db.StudentNotice, 'create', async () => ({}));
  const command = {
    quizId: 3,
    questionIndex: 1,
    choiceIndex: 0,
  };
  await saveAnswer(actor, command);
  const [active] = await listQuizzes(actor);
  assert.deepEqual(active.savedAnswers, [null, 0]);
  assert.equal(active.questions[0].correct, undefined);
  const [teacher] = await listQuizzes({
    ...actor,
    role: 'teacher',
  });
  assert.equal(teacher.savedAnswers, undefined);
  await assert.rejects(saveAnswer({
    ...actor,
    role: 'teacher',
  }, command));
  await assert.rejects(saveAnswer(actor, {
    ...command,
    choiceIndex: 2,
  }));
  await saveAnswer(actor, {
    ...command,
    questionIndex: 0,
    choiceIndex: 1,
  });
  assert.deepEqual(attempt.answers, [1, 0]);
  await finishQuiz(actor, {
    quizId: 3,
    answers: [1, 0],
  });
  assert.equal(attempt.score, 1);
  await assert.rejects(saveAnswer(actor, command), /Попытка недоступна/);
  assert.equal((await listQuizzes(actor))[0].savedAnswers, undefined);
});
