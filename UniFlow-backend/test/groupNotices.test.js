import test from 'node:test';
import assert from 'node:assert/strict';

for (const name of [
  'ASSISTANT_CHAT_TOKEN', 'JWT_SECRET', 'SERVICE_USER_CONTEXT_SECRET',
  'INTEGRATION_SERVICE_CONTEXT_SECRET', 'INTEGRATION_API_TOKEN', 'CLAIM_CODE_PEPPER',
  'MYSQL_HOST', 'MYSQL_USER', 'MYSQL_PASSWORD', 'MYSQL_DB', 'NATS_HOST',
]) process.env[name] = 'test-fixture-unconnected-0000000000000000';

const { default: db } = await import('#db');
const { default: nats } = await import('#infrastructure/nats.js');
const { default: storage } = await import('#infrastructure/storage.js');
const { default: createAssignment } = await import('#controllers/academic/createAssignment.js');
const { default: createGrade } = await import('#controllers/academic/createAssignmentGrade.js');
const { default: createMaterial } = await import('#controllers/academic/createCourseMaterial.js');
const { default: createSubmission } = await import('#controllers/academic/createSubmission.js');
const { default: createNews } = await import('#controllers/announcement/create.js');
const { default: createAnnouncement } = await import('#controllers/academic/createCourseAnnouncement.js');
const { assignmentReminders, quizReminders } = await import('#services/deadlines.js');
const { default: operations } = await import('../src/operations/integration.js');
const context = {
  user: {
    id: 9,
    roles: ['admin'],
  },
};
const params = {
  courseId: 1,
  assignmentId: 2,
};
const members = [
  {
    userId: 7,
    role: 'student',
    groupId: 3,
    subgroup: '1',
  },
  {
    userId: 8,
    role: 'leader',
    groupId: 3,
    subgroup: '2',
  },
  {
    userId: 9,
    role: 'teacher',
    groupId: 3,
  },
];

function setup(t, deadlines = []) {
  const saved = [];
  t.mock.method(db.sequelize, 'transaction', async (run) => run({
    LOCK: {
      UPDATE: 'UPDATE',
    },
    afterCommit() {},
  }));
  t.mock.method(db.StudyGroup, 'findOne', async () => ({
    id: 3,
  }));
  t.mock.method(db.UserGroupMembership, 'findOne', async ({ where }) => members.find((m) => m.userId === where.userId));
  t.mock.method(db.UserGroupMembership, 'findAll', async ({ where }) => {
    assert.equal(where.status, 'active');
    return members.filter((m) => (!where.role || where.role.includes(m.role))
      && (!where.userId || where.userId.includes(m.userId)));
  });
  t.mock.method(db.StudentNotice, 'bulkCreate', async (rows) => saved.push(...rows));
  t.mock.method(db.StudentNotice, 'findAll', async ({ where }) => saved.filter((row) => row.eventKey === where.eventKey));
  t.mock.method(nats, 'request', async (topic, { payload }) => {
    if (topic === 'academic.courses.v1.get') {
      return {
        id: 1,
        groupCode: 'G',
        teacherUserId: 9,
        name: 'SQL',
      };
    }
    if (topic === 'academic.assignments.v1.get') {
      return {
        id: 2,
        courseId: 1,
        groupCode: 'G',
        title: 'Работа',
      };
    }
    if (topic === 'academic.assignments.v1.deadlines') return deadlines;
    return {
      ...payload,
      id: 10,
      attemptNumber: 2,
    };
  });
  return saved;
}

test('Drafts stay silent, course news and published assignments reach students, targeted materials stay private', async (t) => {
  const saved = setup(t);
  const payload = {
    title: 'SQL',
    instructions: 'Практика',
    state: 'draft',
  };
  await createAssignment({
    context,
    params,
    payload,
  });
  assert.equal(saved.length, 0);
  await createAssignment({
    context,
    params,
    payload: {
      ...payload,
      state: 'published',
    },
  });
  await createAnnouncement({
    context,
    params,
    payload: {
      title: 'Курс',
      body: 'Текст',
    },
  });
  await createMaterial({
    context,
    params,
    payload: {
      title: 'Лекция',
      materialType: 'lecture',
      recipientIds: [8],
    },
  });
  assert.deepEqual(saved.map((row) => row.userId), [7, 8, 7, 8, 8]);
  assert.match(saved.at(-1).body, /Лекция/);
});

test('Submission reaches the course teacher and a zero grade reaches only the student', async (t) => {
  const saved = setup(t);
  t.mock.method(storage, 'upload', async () => {});
  await createSubmission({
    context: {
      user: {
        id: 7,
      },
    },
    params,
    files: [{
      originalname: 'task.sql',
      buffer: Buffer.from('SELECT 1'),
      size: 8,
    }],
  });
  await createGrade({
    context,
    params,
    payload: {
      userId: 7,
      resultType: 'score',
      score: 0,
    },
  });
  assert.deepEqual(saved.map((row) => row.userId), [9, 7]);
  assert.match(saved[0].body, /попытка №2/);
  assert.match(saved[1].body, /— 0$/);
});

test('Schedule subgroup, university announcements and event cards respect audiences', async (t) => {
  const saved = setup(t);
  await operations.notifyScheduleChange({
    payload: {
      groupCode: 'G',
      body: 'Замена',
      subgroup: '1',
      actorId: 9,
    },
  });
  const payload = {
    title: 'Семинар',
    body: 'Программа',
  };
  await createNews({
    context,
    payload,
  });
  await createNews({
    context,
    payload: {
      ...payload,
      card: {
        eventDescription: 'Встреча',
      },
    },
  });
  assert.deepEqual(saved.map((row) => row.userId), [7, 7, 8, 7, 8]);
  assert.match(saved[1].body, /объявление/);
  assert.match(saved[3].body, /мероприятие/);
});

test('Repeat scans skip delivered deadlines, graded quizzes and expired work, and respect revision dates', async (t) => {
  const dueAt = new Date(Date.now() + 3600000);
  const work = {
    id: 1,
    groupCode: 'G',
    dueAt,
    title: 'SQL',
    excluded: [8],
    revisions: [{
      userId: 8,
      dueAt,
    }],
  };
  const saved = setup(t, [work, {
    ...work,
    id: 2,
    dueAt: new Date(0),
    revisions: [],
  }]);
  t.mock.method(db.Quiz, 'findAll', async () => [{
    id: 4,
    title: 'Тест',
    groupId: 3,
    dueAt,
  }]);
  t.mock.method(db.QuizAttempt, 'findAll', async () => [{
    quizId: 4,
    userId: 7,
    score: 0,
  }]);
  for (let i = 0; i < 2; i += 1) {
    await assignmentReminders();
    await quizReminders();
  }
  assert.deepEqual(saved.map((row) => row.userId), [7, 8, 8]);
  assert.match(saved[1].body, /Доработка/);
  assert.equal(saved[2].targetId, 4);
  work.dueAt = new Date(Date.now() + 7200000);
  await assignmentReminders();
  assert.equal(saved.length, 4);
});

test('Schedule messages cannot select unrelated recipients or categories', async () => {
  const { loadOpenapiRoutes, validateRequest } = await import('../src/lib/openapi.js');
  const routes = await loadOpenapiRoutes('src/docs/nats/openapi.yml');
  const route = routes.find((row) => row.operationId === 'notifyScheduleChange');
  const payload = {
    groupCode: 'G',
    body: 'Перенос',
    actorId: 9,
    subgroup: null,
  };
  validateRequest({
    payload,
  }, route);
  assert.throws(() => validateRequest({
    payload: {
      ...payload,
      recipientIds: [9],
    },
  }, route));
  assert.throws(() => validateRequest({
    payload: {
      ...payload,
      category: 'reviews',
    },
  }, route));
});
