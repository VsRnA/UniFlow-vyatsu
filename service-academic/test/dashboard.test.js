import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import RefParser from 'json-schema-ref-parser';

process.env.SERVICE_USER_CONTEXT_SECRET = 'test-fixture-unconnected-0000000000000000';
const { default: db } = await import('#db');
const { default: dashboard } = await import('../controllers/course/dashboard.js');

function request(teacher) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const claims = Buffer.from(JSON.stringify({
    audience: 'uniflow-internal-services', requestId: 'test', userId: 7,
    roles: [], issuedAt, expiresAt: issuedAt + 60,
  })).toString('base64url');
  const signature = createHmac('sha256', process.env.SERVICE_USER_CONTEXT_SECRET).update(claims).digest('base64url');
  return {
    payload: { groupCode: 'G', teacher },
    context: { requestId: 'test', userAssertion: claims + '.' + signature },
  };
}

test('Dashboard requires verified service identity and matches the NATS contract', async () => {
  const spec = await RefParser.dereference('schemas/nats/openapi.yml');
  assert.equal(spec.paths['academic.courses.v1.dashboard'].request.operationId, 'getDashboard');
  await assert.rejects(dashboard({ payload: { groupCode: 'G' } }), { code: 'ERR_UNAUTHORIZED' });
});

function setup(t, teacher) {
  t.mock.method(db.Course, 'findAll', async ({ where }) => {
    assert.deepEqual(where, { groupCode: 'G', isActive: true });
    return [{ id: 1, name: 'Math', teacherUserId: 7 }, { id: 2, name: 'SQL', teacherUserId: 8 }];
  });
  return t.mock.method(db.Assignment, 'findAll', async ({ where }) => {
    assert.deepEqual(where, teacher ? { courseId: [1] } : { courseId: [1, 2], state: 'published' });
    return Array.from({ length: 8 }, (_, id) => ({
      id: id + 1, title: 'Task', courseId: 1, instructions: 'Private',
      assignmentType: 'lab', dueAt: new Date(Date.now() + 60000), state: teacher && !id ? 'draft' : 'published',
    }));
  });
}

test('Student reads one batch per resource and sees only personal progress', async t => {
  const tasks = setup(t, false);
  const materials = t.mock.method(db.CourseMaterial, 'findAll', async ({ where, limit }) => {
    assert.ok(where.isPublished);
    assert.deepEqual(where.courseId, [1, 2]);
    assert.equal(limit, 1);
    return [{ courseId: 2, title: 'Chapter' }];
  });
  const attempts = t.mock.method(db.Submission, 'findAll', async ({ where }) => {
    assert.equal(where.userId, 7);
    assert.equal(where.assignmentId.length, 8);
    return [{ assignmentId: 1, state: 'submitted', submittedAt: new Date() }];
  });
  const grades = t.mock.method(db.GradeRecord, 'findAll', async ({ where }) => {
    assert.equal(where.userId, 7);
    return [{ assignmentId: 2, score: 0, createdAt: new Date() }];
  });
  const result = await dashboard(request(false));
  assert.deepEqual(result.upcoming.map(task => task.id), [3, 4, 5]);
  assert.equal(result.graded[0].myScore, 0);
  assert.equal(result.graded[0].instructions, undefined);
  assert.equal(result.latest.courseName, 'SQL');
  assert.equal(result.pendingCount, 0);
  for (const query of [tasks, materials, attempts, grades]) assert.equal(query.mock.callCount(), 1);
});

test('Teacher sees owned courses, with the latest eligible attempt per student', async t => {
  setup(t, true);
  const submissions = t.mock.method(db.Submission, 'findAll', async ({ where }) => {
    assert.deepEqual(where.assignmentId, [2, 3, 4, 5, 6, 7, 8]);
    return [
      { assignmentId: 2, userId: 1, attemptNumber: 1, state: 'submitted' },
      { assignmentId: 2, userId: 1, attemptNumber: 2, state: 'accepted' },
      { assignmentId: 3, userId: 2, attemptNumber: 2, state: 'pending' },
      ...[1, 2, 3, 4].map(userId => ({ assignmentId: 3, userId, attemptNumber: 1, state: 'submitted' })),
    ];
  });
  const result = await dashboard(request(true));
  assert.deepEqual(result.courses, [{ id: 1, name: 'Math' }]);
  assert.equal(submissions.mock.callCount(), 1);
  assert.equal(result.pendingCount, 4);
  assert.deepEqual(result.pending.map(task => task.id), [3]);
  assert.equal(result.pending[0].pendingCount, 4);
  assert.equal(result.pending[0].userId, undefined);
});

test('Grading uses the configured maximum or 100 when omitted', async t => {
  const { default: createGrade } = await import('../controllers/grade/create.js');
  const course = { isActive: true, teacherUserId: 7 };
  t.mock.method(db.Assignment, 'findByPk', async id => ({
    id, course, details: id === 1 ? { maximum: 10 } : null,
  }));
  const save = t.mock.method(db.GradeRecord, 'create', async data => data);
  const grade = (assignmentId, score) => createGrade({
    context: request(true).context,
    payload: { assignmentId, score, userId: 8, resultType: 'score' },
  });
  assert.equal((await grade(1, 10)).score, 10);
  assert.equal((await grade(2, 100)).score, 100);
  await assert.rejects(grade(1, 10.01), /максимальный балл/);
  await assert.rejects(grade(2, 100.01), /максимальный балл/);
  assert.equal(save.mock.callCount(), 2);
});

test('Group assignments require signed identity and the group NATS contract', async () => {
  const { default: operations } = await import('../operations/learning.js');
  const { default: routes } = await import('../infrastructure/nats/routes.js');
  const { validateRequest } = await import('../infrastructure/nats/request.js');
  const route = (await routes()).find(item => item.path === 'academic.assignments.v1.listForGroup');
  validateRequest(request(false), route);
  assert.throws(() => validateRequest({ payload: { groupCode: 'G' } }, route), { code: 'ERR_VALIDATION' });
  assert.throws(() => validateRequest({ payload: { ...request(true).payload, userId: 7 } }, route), { code: 'ERR_VALIDATION' });
  await assert.rejects(operations[route.operationId].handler({ payload: request(false).payload }), { code: 'ERR_UNAUTHORIZED' });
});

for (const teacher of [false, true]) {
  test('One group query limits unpublished work to the owning teacher, teacher=' + teacher, async t => {
    const { default: list } = await import('../controllers/assignment/listForGroup.js');
    t.mock.method(db.Course, 'findAll', async ({ where }) => {
      assert.deepEqual(where, { groupCode: 'G', isActive: true });
      return [{ id: 1, teacherUserId: 7 }, { id: 2, teacherUserId: 9 }];
    });
    const assignments = t.mock.method(db.Assignment, 'findAll', async ({ where }) => {
      assert.deepEqual(where.courseId, [1, 2]);
      assert.equal(where.state, teacher ? undefined : 'published');
      return [
        { id: 11, courseId: 1, state: 'draft' },
        { id: 12, courseId: 2, state: 'closed' },
        { id: 13, courseId: 2, state: 'published' },
      ];
    });
    const attempts = t.mock.method(db.Submission, 'findAll', async ({ where }) => {
      assert.equal(where.userId, 7);
      assert.deepEqual(where.assignmentId, teacher ? [11, 13] : [13]);
      return [];
    });
    t.mock.method(db.GradeRecord, 'findAll', async () => [{ assignmentId: 13, score: 0, createdAt: new Date() }]);
    const result = await list(request(teacher));
    assert.deepEqual(result.map(row => row.id), teacher ? [11, 13] : [13]);
    assert.equal(result.at(-1).myScore, 0);
    assert.equal(assignments.mock.callCount(), 1);
    assert.equal(attempts.mock.callCount(), 1);
  });
}
