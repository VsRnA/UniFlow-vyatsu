import { rAcademicAssignments, rQuizzes, rQuizAttempts } from '#repos';
import { groupNotice } from './groupNotices.js';

const day = 86400000;
const labels = {
  quiz: 'Тест',
  revision: 'Доработка',
  assignment: 'Задание',
};
const date = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Kirov',
  dateStyle: 'short',
  timeStyle: 'short',
});

async function remind({ kind, item, dueAt, recipientIds, excluded }) {
  const end = new Date(dueAt);
  const remaining = end.getTime() - Date.now();
  if (!(remaining > 0 && remaining <= day)) return;
  await groupNotice({
    groupCode: item.groupCode,
    groupId: item.groupId,
    category: 'deadlines',
    recipientIds,
    excluded,
    quizId: kind === 'quiz' ? item.id : undefined,
    eventKey: [kind, item.id, end.getTime()].join(':'),
    body: `${labels[kind]} «${item.title}» · сдайте до ${date.format(end)} (Киров)`,
  });
}

export async function assignmentReminders() {
  let afterId = 0;
  let page;
  do {
    page = await rAcademicAssignments.deadlines(afterId);
    for (const item of page) {
      await remind({
        kind: 'assignment',
        item,
        dueAt: item.dueAt,
        excluded: item.excluded,
      });
      for (const revision of item.revisions) {
        await remind({
          kind: 'revision',
          item,
          dueAt: revision.dueAt,
          recipientIds: [revision.userId],
        });
      }
      afterId = item.id;
    }
  } while (page.length === 50);
}

export async function quizReminders() {
  const now = new Date();
  const quizzes = await rQuizzes.deadlines(now, new Date(now.getTime() + day));
  if (!quizzes.length) return;
  const attempts = await rQuizAttempts.list({
    quizId: quizzes.map((q) => q.id),
  }, {
    sequelizeOptions: {
      attributes: ['quizId', 'userId', 'score', 'deadline'],
    },
  });
  for (const item of quizzes) {
    const excluded = attempts
      .filter((a) => a.quizId === item.id && (a.score !== null || a.deadline <= now))
      .map((a) => a.userId);
    await remind({
      kind: 'quiz',
      item,
      dueAt: item.dueAt,
      excluded,
    });
  }
}

export function startReminders() {
  let running;
  function tick() {
    if (running) return;
    running = Promise.allSettled([assignmentReminders(), quizReminders()]).then((results) => {
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          console.error('Deadline check failed', index ? 'quiz' : 'assignment', result.reason?.code);
        }
      });
      running = undefined;
    });
  }
  tick();
  const timer = setInterval(tick, 5 * 60000);
  return () => {
    clearInterval(timer);
    return running;
  };
}
