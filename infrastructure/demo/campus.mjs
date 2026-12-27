import { readFileSync } from 'node:fs';
import db from '#db';

const { date, year, programs, disciplines, people, courses, ids } = JSON.parse(readFileSync(0, 'utf8'));
const at = (day, minutes = 0) => new Date(Date.parse(date + 'T12:00:00+03:00') + day * 86400000 + minutes * 60000);

async function seed(transaction) {
  async function ensure(model, where, fields, day, minutes = 0, duration = 0) {
    const defaults = { ...fields, createdAt: at(day, minutes) };
    if (model.rawAttributes.updatedAt) defaults.updatedAt = at(day, minutes + duration);
    const [row] = await model.findOrCreate({ where, defaults, silent: true, transaction });
    return row;
  }
  async function notice(groupId, userId, body, targetKind, targetId, day) {
    await ensure(db.StudentNotice, { groupId, userId, body }, {
      targetKind, targetId, readAt: day < -5 ? at(day, 90) : null,
    }, day, 45);
  }
  for (const [i, person] of people.entries()) {
    await db.NotificationPreference.findOrCreate({
      where: { userId: ids[person.key], code: 'events' }, defaults: { enabled: i % 3 !== 0 }, transaction,
    });
  }
  for (const { group, semester } of programs) {
    const { id: groupId } = await db.StudyGroup.findOne({ where: { code: group }, transaction, rejectOnEmpty: true });
    const students = people.filter(p => p.group === group && p.role !== 'teacher').map(p => ids[p.key]);
    const term = semester % 2 ? (year - 1) + '-2' : year + '-1';
    const curriculum = courses.filter(c => c.group === group);
    for (const [position, course] of curriculum.entries()) {
      const { teacherId, courseId, grades, index } = course;
      const { subject, questions } = disciplines[index];
      const quizzes = [];
      for (const [i, label] of ['Входной контроль', 'Тренировка', 'Рубежный контроль'].entries()) {
        const opens = [-60, -8, position - 1][i];
        const due = [-52, 16, 5 + position][i];
        const title = subject + ' · ' + label;
        quizzes.push(await ensure(db.Quiz, { groupId, teacherId, title }, {
          subject, questions, minutes: 15, opensAt: at(opens), dueAt: at(due),
          training: i === 1, allowReview: true, passScore: 1, maxAttempts: i === 1 ? 3 : 1,
        }, opens - 4));
      }
      for (const [j, userId] of students.entries()) {
        const mark = 3 + (j + position) % 3;
        const examDay = (Date.parse(course.examDate) - Date.parse(date)) / 86400000;
        const result = await ensure(db.FinalResult, { groupId, userId, courseId, term }, {
          teacherId, mark, subject,
        }, examDay);
        await notice(groupId, userId, 'Итог по дисциплине «' + subject + '» — ' + mark, 'result', result.id, examDay);
        const correct = (j + position) % 3 !== 0;
        await ensure(db.QuizAttempt, { quizId: quizzes[0].id, userId, ordinal: 1 }, {
          deadline: at(-54, 15), answers: [0, correct ? 1 : 2], score: correct ? 2 : 1,
        }, -54, 0, 9);
        if (j === position) {
          await ensure(db.QuizAttempt, { quizId: quizzes[1].id, userId, ordinal: 1 }, {
            deadline: at(-4, 15), answers: [0, 2], score: 1,
          }, -4, 0, 8);
        }
        await notice(groupId, userId, 'Назначен тест «' + quizzes[2].title + '»', 'quiz', quizzes[2].id, position - 5);
        const confirmed = grades.find(g => g.userId === userId && g.i === 0);
        await ensure(db.GradeConfirmation, { gradeId: confirmed.gradeId }, {
          groupId, userId, assignmentId: confirmed.assignmentId,
        }, confirmed.reviewed + 1);
        if (j !== position) continue;
        const grade = grades.find(g => g.userId === userId && g.i === 3);
        const appeal = await ensure(db.StudentThread, { groupId, userId, gradeId: grade.gradeId }, {
          teacherId, assignmentId: grade.assignmentId, category: 'Оценки', title: grade.title, status: 'open',
        }, -2);
        await ensure(db.ThreadMessage, { threadId: appeal.id, userId }, {
          body: 'Уточните, пожалуйста, учтён ли контрольный пример в приложении к отчёту?',
        }, -2);
        await notice(groupId, teacherId, 'Проверка оценки №' + appeal.id + ' · ' + grade.title, 'thread', appeal.id, -2);
        const support = await ensure(db.StudentThread, { groupId, userId, title: 'Как подготовиться к защите по курсу «' + subject + '»?' }, {
          status: j % 2 ? 'open' : 'closed', category: 'Учёба',
        }, -9);
        await ensure(db.ThreadMessage, { threadId: support.id, userId }, {
          body: 'Нужно ли принести распечатанный отчёт на защиту?',
        }, -9);
        await ensure(db.ThreadMessage, { threadId: support.id, userId: teacherId }, {
          body: 'Достаточно электронной версии. Подготовьте демонстрацию контрольного примера.',
        }, -8);
        await notice(groupId, userId, 'Ответ на обращение №' + support.id, 'thread', support.id, -8);
      }
    }
  }
}
try {
  await db.sequelize.transaction(seed);
} finally {
  await db.sequelize.close();
}
