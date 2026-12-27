import assert from 'node:assert/strict';
import test from 'node:test';

// Keep service configuration local to this test process. All database calls are mocked.
for (const name of [
  'ASSISTANT_CHAT_TOKEN', 'JWT_SECRET', 'SERVICE_USER_CONTEXT_SECRET',
  'INTEGRATION_SERVICE_CONTEXT_SECRET', 'INTEGRATION_API_TOKEN', 'CLAIM_CODE_PEPPER',
  'MYSQL_HOST', 'MYSQL_USER', 'MYSQL_PASSWORD', 'MYSQL_DB',
]) {
  process.env[name] = 'test-fixture-unconnected-0000000000000000';
}

process.env.NATS_HOST = 'unconnected';
const { default: db } = await import('#db');
const { default: portal } = await import('#controllers/portal/index.js');
const { listNotices, readNotice } = await import('#controllers/portal/srv/results.js');
const { contactSupport, listThreads, reply } = await import('#controllers/portal/srv/threads.js');

const actor = {
  userId: 7,
  groupId: 2,
  role: 'student',
};

test('Notify only the recipient in the group and keep historical notices readable', async (t) => {
  const historical = {
    id: 2,
    body: 'Смена аудитории',
    readAt: null,
    createdAt: new Date(),
  };
  t.mock.method(db.StudentNotice, 'findAll', async ({ where }) => {
    assert.deepEqual(where, {
      userId: 7,
      groupId: 2,
    });
    return [
      {
        ...historical,
        targetKind: null,
        targetId: null,
      },
      {
        ...historical,
        id: 3,
        targetKind: 'thread',
        targetId: 11,
      },
    ];
  });
  const [original, linked] = await listNotices(actor);
  assert.deepEqual(original, historical);
  assert.deepEqual(linked.target, {
    kind: 'thread',
    id: 11,
  });
});

test('Read notice independently of the linked object', async (t) => {
  t.mock.method(db.StudentNotice, 'update', async (values, { where }) => {
    assert.deepEqual(where, {
      id: 3,
      groupId: 2,
      userId: 7,
      readAt: null,
    });
    assert.ok(values.readAt instanceof Date);
    return [1];
  });
  assert.deepEqual(await readNotice(actor, {
    id: 3,
  }), {
    count: 1,
  });
});

test('An earlier notice cannot restore revoked membership', async (t) => {
  t.mock.method(db.StudyGroup, 'findOne', async () => ({
    id: 2,
    code: 'ИТ',
  }));
  t.mock.method(db.UserGroupMembership, 'findOne', async ({ where }) => {
    assert.deepEqual(where, {
      userId: 7,
      groupId: 2,
      status: 'active',
    });
    return null;
  });
  const request = {
    params: {
      groupId: 2,
    },
    context: {
      user: {
        id: 7,
      },
    },
  };
  await assert.rejects(portal(listThreads, false)(request), /членство/);
});

test('A thread delegated to a different teacher stays inaccessible', async (t) => {
  t.mock.method(db.StudentThread, 'findAll', async ({ where }) => {
    assert.deepEqual(where, {
      groupId: 2,
    });
    return [{
      id: 11,
      userId: 6,
      teacherId: 5,
    }];
  });
  assert.deepEqual(await listThreads({
    ...actor,
    role: 'teacher',
  }), []);
});

test('A sole teacher can contact support without notifying or resolving their own request', async (t) => {
  const author = {
    ...actor,
    role: 'teacher',
  };
  const transaction = {
    LOCK: {
      UPDATE: 'UPDATE',
    },
  };
  t.mock.method(db.sequelize, 'transaction', async (run) => run(transaction));
  t.mock.method(db.UserGroupMembership, 'findAll', async ({ where }) => {
    assert.deepEqual(where, {
      groupId: actor.groupId,
      role: 'teacher',
      status: 'active',
    });
    return [{
      userId: actor.userId,
    }];
  });
  const thread = {
    id: 11,
    teacherId: null,
  };
  t.mock.method(db.StudentThread, 'create', async (fields) => Object.assign(thread, fields));
  t.mock.method(db.StudentThread, 'findOne', async () => thread);
  t.mock.method(db.StudentThread, 'findAll', async () => [thread]);
  t.mock.method(db.ThreadMessage, 'create', async (fields) => ({
    id: 12,
    ...fields,
  }));
  t.mock.method(db.ThreadMessage, 'findAll', async () => []);
  const notify = t.mock.method(db.StudentNotice, 'create', async () => {});
  const { id } = await contactSupport(author, {
    title: 'Вопрос',
    body: 'Журнал недоступен',
  });
  assert.equal(id, thread.id);
  assert.equal(notify.mock.callCount(), 0);
  assert.match((await listThreads(author))[0].responsible, /нужен другой преподаватель/);
  assert.deepEqual(await listThreads({
    ...actor,
    userId: 9,
  }), []);
  for (const action of [{
    decision: 'closed',
  }, {
    stage: 'resolved',
  }]) {
    await assert.rejects(reply(author, {
      threadId: id,
      body: 'Ответ',
      ...action,
    }), {
      statusCode: 403,
    });
  }
});

test('All three review decisions notify only the submission author', async (t) => {
  const { default: review } = await import('#controllers/academic/reviewSubmission.js');
  const { default: nats } = await import('#infrastructure/nats.js');
  t.mock.method(db.StudyGroup, 'findOne', async () => ({
    id: 2,
  }));
  t.mock.method(db.UserGroupMembership, 'findOne', async () => ({
    groupId: 2,
    role: 'teacher',
  }));
  t.mock.method(nats, 'request', async (subject, { payload }) => {
    if (subject === 'academic.submissions.v1.file') {
      return {
        groupCode: 'test',
      };
    }
    if (subject === 'academic.assignments.v1.get') {
      return {
        title: 'Лабораторная №3',
      };
    }
    assert.equal(subject, 'academic.submissions.v1.review');
    return {
      userId: 7,
      assignmentId: 12,
      state: payload.state,
      attemptNumber: 1,
    };
  });
  const transaction = {
    afterCommit: t.mock.fn(),
  };
  t.mock.method(db.sequelize, 'transaction', async (run) => run(transaction));
  t.mock.method(db.UserGroupMembership, 'findAll', async ({ where }) => {
    assert.deepEqual(where.userId, [7]);
    return [{
      userId: 7,
    }];
  });
  const create = t.mock.method(db.StudentNotice, 'bulkCreate', async () => {});
  for (const state of ['accepted', 'rejected', 'returned']) {
    const result = await review({
      params: {
        submissionId: '4',
      },
      context: {
        user: {
          id: 9,
        },
      },
      payload: {
        state,
      },
    });
    assert.equal(result.state, state);
  }
  assert.equal(create.mock.callCount(), 3);
  assert.match(create.mock.calls[0].arguments[0][0].body, /принята/);
  assert.match(create.mock.calls[1].arguments[0][0].body, /отклонена/);
  const [[notice], options] = create.mock.calls[2].arguments;
  assert.equal(notice.userId, 7);
  assert.equal(notice.groupId, 2);
  assert.match(notice.body, /Лабораторная №3.*доработку/);
  assert.equal(options.transaction, transaction);
  assert.equal(transaction.afterCommit.mock.callCount(), 3);
});
