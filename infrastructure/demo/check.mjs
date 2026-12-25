// Run inside the isolated demo app. No provider credentials or JWTs leave the process.
import assert from 'node:assert/strict';
import authenticate from '#controllers/integration/authenticateIdentity.js';
import db from '#db';

assert.equal(process.env.MYSQL_DB, 'uniflow_demo');
assert.equal(process.env.NODE_ENV, 'development');
async function client(externalUserId) {
  const { token } = await authenticate({
    payload: { provider: 'demo', applicationId: 'local', externalUserId },
  });
  return async (path, expected = 200, method = 'GET', body) => {
    const form = body instanceof FormData;
    const response = await fetch('http://127.0.0.1:' + (process.env.PORT || 3001) + '/api' + path, {
      method,
      body: form ? body : JSON.stringify(body),
      headers: {
        authorization: 'JWT ' + token,
        ...(body && !form && { 'content-type': 'application/json' }),
      },
    });
    const result = await response.json();
    console.log(
      externalUserId,
      path,
      response.status,
      Array.isArray(result.data) ? result.data.length : '',
      result.error?.message || '',
    );
    assert.equal(response.status, expected);
    return result.data;
  };
}
try {
  assert.equal(process.env.TIMEWEB_ENDPOINT, 'http://127.0.0.1:14569');
  const student = await client('anna');
  const control = await client('control');
  const teacher = await client('teacher');
  const user = await student('/users/v1/me');
  assert.equal(user.firstName, 'Анна');
  const groups = await student('/users/v1/me/groups');
  assert.equal(groups.find((g) => g.id === user.selectedGroupId).code, 'ИТ-21');
  const base = '/academic/v1';
  const query = '?groupCode=ИТ-21';
  const schedule = await student(base + '/schedule/today' + query);
  console.log(schedule.map((s) => [s.subject, s.startsAt, s.room]));
  const courses = await student(base + '/courses' + query);
  assert.equal(courses.length, 3);
  const course = base + '/courses/' + courses.find((c) => c.name === 'Базы данных').id;
  await control(course, 403);
  await teacher(course);
  const materials = await student(course + '/materials');
  const example = materials.find((m) => m.fileUrl);
  assert.equal(new URL(example.fileUrl).origin, process.env.TIMEWEB_ENDPOINT);
  assert.equal((await fetch(example.fileUrl)).status, 200);
  await control(course + '/materials', 403);
  const leader = await client('leader');
  const second = (await leader('/users/v1/me/groups')).find((g) => g.code === 'ИТ-22');
  assert.ok(second);
  const roster = await leader('/groups/v1/' + groups[0].id + '/members');
  assert.ok(roster.some((m) => m.userId === user.id));
  const peerTasks = await leader(course + '/assignments');
  assert.ok(peerTasks.every((task) => task.myScore === undefined && !task.mySubmissionState));
  await student(course + '/announcements');
  const tasks = await student(course + '/assignments');
  assert.equal(tasks.length, 2);
  for (const task of tasks) {
    const path = base + '/assignments/' + task.id;
    const variants = await student(path + '/variants');
    const attempts = await student(path + '/submissions/me');
    if (task.title.endsWith('3')) {
      assert.equal(task.mySubmissionState, 'accepted');
      const file = base + '/submissions/' + attempts[0].id + '/file';
      const { url } = await teacher(file);
      assert.equal(new URL(url).origin, process.env.TIMEWEB_ENDPOINT);
      const response = await fetch(url);
      assert.equal(response.status, 200);
      assert.ok((await response.text()).startsWith('%PDF-'));
      await control(file, 403);
    }
    if (process.env.DEMO_WRITE_CHECK === '1' && task.title.endsWith('4') && !attempts.length) {
      if (!variants[0].selectedByMe)
        await student(path + '/variant-selection', 200, 'POST', { variantId: variants[0].id });
      const form = new FormData();
      const sample = tasks.find((t) => t.title.endsWith('3'));
      const [prior] = await student(base + '/assignments/' + sample.id + '/submissions/me');
      const { url } = await student(base + '/submissions/' + prior.id + '/file');
      form.set('file', await (await fetch(url)).blob(), 'report.pdf');
      const submission = await student(path + '/submissions', 201, 'POST', form);
      await teacher(base + '/submissions/' + submission.id + '/file');
      await teacher(path + '/grades', 201, 'POST', {
        userId: user.id,
        resultType: 'score',
        score: 9,
        comment: 'Проверено',
      });
      const updated = (await student(course + '/assignments')).find((t) => t.id === task.id);
      assert.equal(updated.myScore, 9);
      assert.equal(updated.mySubmissionState, 'submitted');
    }
    const grades = await student(path + '/grades/me');
    if (task.title.endsWith('3')) {
      assert.equal(Number(grades[0].score), 8);
      assert.equal(task.myScore, 8);
    }
  }
  const history = await student(base + '/attendance/history' + query);
  assert.ok(history.some((s) => s.mark === 'present'));
  await student('/announcements/v1');
  if (process.env.DEMO_WRITE_CHECK === '1') {
    const original = (await leader('/users/v1/me')).selectedGroupId;
    const select = (groupId) => leader('/users/v1/me/selected-group', 200, 'PUT', { groupId });
    try {
      await select(second.id);
      assert.equal((await leader('/users/v1/me')).selectedGroupId, second.id);
    } finally {
      await select(original);
    }
    await control('/users/v1/me/selected-group', 403, 'PUT', { groupId: user.selectedGroupId });
    const lesson = schedule.find((item) => item.subject === 'Базы данных');
    assert.equal(lesson?.room, '304', 'Для записи нужна сегодняшняя пара без ручной замены аудитории');
    const roomPath = base + '/schedule/' + lesson.id + '/room-override';
    await teacher(roomPath, 200, 'PUT', { room: '999' });
    try {
      const changed = await student(base + '/schedule/today' + query);
      assert.equal(changed[0].room, '999');
    } finally {
      await teacher(roomPath, 200, 'DELETE');
    }
    const ticket = await teacher(base + '/schedule/' + lesson.id + '/attendance', 201, 'POST', {});
    const session = base + '/attendance/sessions/' + ticket.sessionId;
    const claim = (expected) => student(session + '/claim', expected, 'POST', { token: ticket.token });
    try {
      const active = await student(base + '/attendance/history' + query + '&includeOpen=true');
      assert.ok(active.some((row) => row.sessionId === ticket.sessionId && row.mark === null && !row.token));
      const own = await student(base + '/attendance/history' + query);
      assert.ok(!own.some((row) => row.sessionId === ticket.sessionId));
      await claim(200);
      await claim(200);
      const records = await teacher(session + '/records');
      assert.equal(records.filter((r) => r.userId === user.id).length, 1);
    } finally {
      await teacher(session, 200, 'PATCH');
    }
    await claim(409);
  }
} finally {
  await db.sequelize.close();
}
