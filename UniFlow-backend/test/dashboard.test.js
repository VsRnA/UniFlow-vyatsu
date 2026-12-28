import assert from 'node:assert/strict';
import test from 'node:test';
import { loadOpenapiRoutes, validateRequest } from '../src/lib/openapi.js';

for (const name of [
  'ASSISTANT_CHAT_TOKEN', 'JWT_SECRET', 'SERVICE_USER_CONTEXT_SECRET',
  'INTEGRATION_SERVICE_CONTEXT_SECRET', 'INTEGRATION_API_TOKEN', 'CLAIM_CODE_PEPPER',
  'MYSQL_HOST', 'MYSQL_USER', 'MYSQL_PASSWORD', 'MYSQL_DB', 'NATS_HOST',
]) process.env[name] = 'test-fixture-unconnected-0000000000000000';

const { default: db } = await import('#db');
const { default: nats } = await import('#infrastructure/nats.js');
const { default: dashboard } = await import('#controllers/portal/dashboard.js');
const { default: profile } = await import('#controllers/user/profile.js');
const { ForbiddenError } = await import('#errors');
const request = { context: { user: { id: 8 } }, query: { groupId: 7 } };
const group = { id: 7, code: 'G', name: 'Group', isActive: true };

test('Dashboard queries require a positive integer group', async () => {
  const routes = await loadOpenapiRoutes('src/docs/openapi.yml');
  for (const id of ['portalTeacherDashboard', 'portalStudentDashboard']) {
    const route = routes.find(item => item.operationId === id);
    assert.equal(validateRequest({ query: { groupId: '7' } }, route).query.groupId, 7);
    for (const groupId of [undefined, '0', '-5', 'x']) {
      assert.throws(() => validateRequest({ query: { groupId } }, route));
    }
  }
});

test('Profile only contains memberships of the signed-in user in active groups', async t => {
  t.mock.method(db.UserGroupMembership, 'findAll', async ({ where }) => {
    assert.deepEqual(where, { userId: 8, status: 'active' });
    return [{ group, role: 'leader' }, { group: { ...group, isActive: false }, role: 'student' }];
  });
  assert.deepEqual(await profile(request), {
    user: request.context.user, groups: [{ id: 7, code: 'G', name: 'Group', role: 'leader' }],
  });
});

function setup(t, role) {
  t.mock.method(db.StudyGroup, 'findOne', async ({ where }) => {
    assert.deepEqual(where, { id: 7, isActive: true });
    return group;
  });
  t.mock.method(db.UserGroupMembership, 'findOne', async ({ where }) => {
    assert.deepEqual(where, { groupId: 7, userId: 8, status: 'active' });
    return role && { role };
  });
  return t.mock.method(nats, 'request', async (subject, { payload }) => {
    if (subject === 'academic.courses.v1.dashboard') {
      assert.deepEqual(payload, { groupCode: 'G', teacher: role === 'teacher' });
      return { courses: [] };
    }
    if (role === 'teacher') {
      assert.equal(payload.teacherUserId, 8);
      return [{ date: payload.from }, { date: payload.to, lessonType: 'Экзамен' }, { date: payload.to }];
    }
    assert.equal(payload.groupCode, 'G');
    assert.equal(Date.parse(payload.to) - Date.parse(payload.from), (payload.kind === 'exam' ? 29 : 6) * 86400000);
    return [];
  });
}

for (const role of [null, 'student', 'leader', 'teacher']) {
  test('Dashboard role and scope · ' + role, async t => {
    const calls = setup(t, role);
    await assert.rejects(dashboard(role !== 'teacher')(request), ForbiddenError);
    assert.equal(calls.mock.callCount(), 0);
    if (!role) return;
    if (role === 'teacher') {
      t.mock.method(db.User, 'findByPk', async id => ({ avatar: String(id) }));
      t.mock.method(db.UserGroupMembership, 'count', async ({ where }) => {
        assert.deepEqual(where, { groupId: 7, status: 'active', role: ['student', 'leader'] });
        return 12;
      });
    }
    const result = await dashboard(role === 'teacher')(request);
    assert.equal(calls.mock.callCount(), role === 'teacher' ? 2 : 3);
    assert.equal(result.students, role === 'teacher' ? 12 : null);
    assert.equal(result.schedule.length, role === 'teacher' ? 2 : 0);
    assert.equal(result.avatar, role === 'teacher' ? '8' : null);
  });
}

test('Group assignments validate groupCode and derive the role from active membership', async t => {
  const { default: list } = await import('#controllers/academic/listGroupAssignments.js');
  const routes = await loadOpenapiRoutes('src/docs/openapi.yml');
  const route = routes.find(item => item.operationId === 'listGroupAssignments');
  assert.throws(() => validateRequest({ query: {} }, route));
  assert.equal(validateRequest({ query: { groupCode: 'G' } }, route).query.groupCode, 'G');
  t.mock.method(db.StudyGroup, 'findOne', async ({ where }) => {
    assert.deepEqual(where, { code: 'G', isActive: true });
    return group;
  });
  let role;
  t.mock.method(db.UserGroupMembership, 'findOne', async ({ where }) => {
    assert.deepEqual(where, { groupId: 7, userId: 8, status: 'active' });
    return role && { role };
  });
  const call = t.mock.method(nats, 'request', async (subject, { payload }) => {
    assert.equal(subject, 'academic.assignments.v1.listForGroup');
    assert.deepEqual(payload, { groupCode: 'G', teacher: role === 'teacher' });
    return [];
  });
  const input = { ...request, query: { groupCode: 'G', teacher: true } };
  await assert.rejects(list(input), ForbiddenError);
  assert.equal(call.mock.callCount(), 0);
  for (role of ['student', 'leader', 'teacher']) assert.deepEqual(await list(input), []);
  assert.equal(call.mock.callCount(), 3);
});
