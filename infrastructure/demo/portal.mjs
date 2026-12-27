import seedStudentProfile from './src/services/studentProfile.cjs';
import seedTaskQuizzes from './src/services/taskQuizzes.cjs';
import { readFileSync } from 'node:fs';
import db from '#db';

if (process.env.SEED_TEST_DATA !== 'true' && (process.env.NODE_ENV !== 'development' || process.env.MYSQL_DB !== 'uniflow_demo'))
  throw Error('Требуется локальная БД uniflow_demo');

const { ids, courseId, gradeId, assignmentId, date, groups } = JSON.parse(readFileSync(0, 'utf8'));
const { anna: userId, teacher: teacherId } = ids;
try {
  await db.sequelize.transaction(async (transaction) => {
    const group = await db.StudyGroup.findOne({
      where: { code: groups?.[0] ?? 'ИТ-21' },
      transaction,
      rejectOnEmpty: true,
      lock: transaction.LOCK.UPDATE,
    });
    const groupId = group.id;
    async function ensure(model, where, defaults) {
      console.error(model.name, JSON.stringify(where));
      const [row] = await model.findOrCreate({ where, defaults, transaction });
      return row;
    }
    const [year, month] = date.split('-').map(Number);
    const term = month >= 9 ? year - 1 + '-2' : month >= 2 ? year - 1 + '-1' : year - 2 + '-2';
    await ensure(
      db.FinalResult,
      { groupId, userId, courseId },
      { teacherId, term, mark: 5, subject: 'Базы данных' },
    );
    const quiz = await ensure(
      db.Quiz,
      { groupId, teacherId, title: 'Основы SQL' },
      {
        minutes: 10,
        questions: [
          {
            prompt: 'Какой оператор читает строки таблицы?',
            choices: ['SELECT', 'DELETE', 'INSERT'],
            correct: 0,
          },
          {
            prompt: 'Какое условие выбирает строки до группировки?',
            choices: ['ORDER BY', 'WHERE', 'HAVING'],
            correct: 1,
          },
        ],
      },
    );
    await seedTaskQuizzes(db.sequelize, transaction);
    await seedStudentProfile(db.sequelize, transaction);
    if (groups) {
      await ensure(db.QuizAttempt, { quizId: quiz.id, userId: ids.maria }, {
        deadline: new Date(date + 'T09:00:00+03:00'), answers: [0, 1], score: 2,
      });
    }
    const support = await ensure(
      db.StudentThread,
      { groupId, userId, title: 'Консультация по SQL' },
      { status: 'open' },
    );
    const appeal = await ensure(
      db.StudentThread,
      { groupId, userId, gradeId },
      {
        teacherId,
        assignmentId,
        title: 'Лабораторная № 3 · 8',
        status: 'open',
      },
    );
    for (const [thread, body] of [
      [support, 'Где найти пример отчёта?'],
      [appeal, 'Прошу проверить баллы за второй запрос.'],
    ]) {
      await ensure(db.ThreadMessage, { threadId: thread.id, userId, body }, {});
      await ensure(
        db.StudentNotice,
        { groupId, userId: teacherId, body: 'Обращение №' + thread.id + ' · ' + thread.title },
        {},
      );
    }
    await ensure(
      db.StudentNotice,
      { groupId, userId, body: 'Опубликован итог по дисциплине «Базы данных»' },
      {},
    );
  });
} finally {
  await db.sequelize.close();
}
