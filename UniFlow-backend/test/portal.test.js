import assert from 'node:assert/strict';
import test from 'node:test';
import RefParser from 'json-schema-ref-parser';
import { readFile } from 'node:fs/promises';
import { loadOpenapiRoutes, validateRequest } from '../src/lib/openapi.js';

const routes = (await loadOpenapiRoutes('src/docs/openapi.yml')).filter((route) => route.path.startsWith('/portal/'));

function validate(operationId, payload, groupId = '1') {
  const operation = routes.find((route) => route.operationId === operationId);
  assert.ok(operation);
  return validateRequest(
    {
      params: {
        groupId,
      },
      headers: {
        'content-type': 'application/json',
      },
      payload,
    },
    operation,
  );
}

test('portal contracts reject substituted identities and invalid input', () => {
  assert.deepEqual(routes.map(route => route.operationId).sort(), [
    'portalAppeal', 'portalConfirmGrade', 'portalContactSupport', 'portalDisconnectChannel',
    'portalDownloadAttachment', 'portalEndSession', 'portalFinishQuiz', 'portalGetAccount',
    'portalGetFaq', 'portalGetProfile', 'portalListChannels', 'portalListConfirmations', 'portalListNotices',
    'portalListQuizzes', 'portalListResults', 'portalListThreads', 'portalPublishQuiz',
    'portalPublishResult', 'portalReadNotice', 'portalReply', 'portalSaveAnswer',
    'portalSetChannel', 'portalSetPreference', 'portalSignOut', 'portalStartQuiz',
    'portalStudentDashboard', 'portalTeacherDashboard', 'portalWatchNotices',
  ]);
  for (const [operationId, payload] of Object.entries({
    portalPublishResult: {
      userId: 3,
      courseId: 10,
      term: '2026-1',
      mark: 4,
    },
    portalReadNotice: {
      id: 2,
    },
    portalPublishQuiz: {
      title: 'SQL',
      minutes: 5,
      questions: [{
        prompt: 'Чтение',
        choices: ['SELECT', 'DROP'],
        correct: 0,
      }],
    },
    portalStartQuiz: {
      quizId: 2,
    },
    portalSaveAnswer: {
      quizId: 2,
      questionIndex: 0,
      choiceIndex: 0,
    },
    portalFinishQuiz: {
      quizId: 2,
      answers: [0],
    },
    portalContactSupport: {
      title: 'SQL',
      body: 'Вопрос',
    },
    portalAppeal: {
      assignmentId: 1,
      gradeId: 2,
      body: 'Проверка',
    },
    portalReply: {
      threadId: 1,
      body: 'Решение',
      decision: 'accepted',
    },
  })) {
    validate(operationId, payload);
    assert.throws(() => validate(operationId, payload, '0'), {
      code: 'REQUEST_VALIDATION_FAILED',
    });
    assert.throws(() => validate(operationId, {
      ...payload,
      teacherId: 2,
    }), {
      code: 'REQUEST_VALIDATION_FAILED',
    });
  }
  assert.throws(() => validate('portalFinishQuiz', {
    quizId: 1,
    answers: [-1],
  }));
  assert.throws(() => validate('portalAppeal', {
    assignmentId: 1,
    gradeId: 2,
    body: '  ',
  }));
});

test('quiz response excludes the key and attendance totals match the NATS contract', async () => {
  const { paths } = JSON.parse(await readFile('src/docs/dist/openapi.dev.json', 'utf8'));
  const response = (path) => paths[path].get.responses[200].content['application/json'].schema.properties.data.items;
  const quiz = response('/api/portal/v1/groups/{groupId}/quizzes');
  assert.deepEqual(Object.keys(quiz.properties.questions.items.properties).sort(), ['choices', 'kind', 'prompt']);
  const history = response('/api/academic/v1/attendance/history');
  const academic = await RefParser.dereference('../service-academic/schemas/nats/openapi.yml');
  const item = academic.paths['academic.attendance.v1.history'].request.responses.OK.content['application/json'].schema.items;
  for (const field of ['presentCount', 'markedCount']) {
    assert.deepEqual(history.properties[field], item.properties[field]);
    assert.equal(history.properties[field].type, 'integer');
    assert.equal(history.properties[field].minimum, 0);
  }
});

test('channel settings accept only a provider and an explicit boolean', () => {
  const operation = routes.find((route) => route.operationId === 'portalSetChannel');
  const check = (payload) => validateRequest({
    params: {},
    headers: {
      'content-type': 'application/json',
    },
    payload,
  }, operation);
  const channel = {
    provider: 'telegram',
    enabled: false,
  };
  check(channel);
  assert.throws(() => check({
    ...channel,
    userId: 5,
  }));
  assert.throws(() => check({
    ...channel,
    provider: 'unknown',
  }));
  assert.throws(() => check({
    provider: 'vk',
  }));
});

test('exam filter and lesson type match across schedule producers, NATS and REST', async () => {
  const source = new URL('../../service-academic/', import.meta.url);
  const { default: isExam } = await import(new URL('controllers/schedule/lib/isExam.js', source));
  const { default: serialize } = await import(new URL('services/serializeSchedules.js', source));
  const rows = serialize([' Экзамен ', 'EXAM', 'Консультация', null].map((lessonType) => ({
    lessonType,
  })));
  assert.deepEqual(rows.filter((row) => isExam(row.lessonType)), rows.slice(0, 2));
  const { paths } = JSON.parse(await readFile('src/docs/dist/openapi.dev.json', 'utf8'));
  const rest = paths['/api/academic/v1/schedule'].get;
  const academic = await RefParser.dereference('../service-academic/schemas/nats/components/schedule.yml');
  const parser = await RefParser.dereference(
    '../service-schedule-parser/schemas/nats/components/schedule.yml',
  );
  const { items } = rest.responses[200].content['application/json'].schema.properties.data;
  const type = items.properties.lessonType;
  assert.equal(type.maxLength, 64);
  assert.deepEqual(academic.ScheduleItem.properties.lessonType, type);
  const lesson = academic.ReplaceScheduleRange.properties.lessons.items;
  assert.deepEqual(lesson.properties.lessonType, type);
  assert.deepEqual(parser.Lesson.properties.lessonType, type);
  const filter = rest.parameters.find((parameter) => parameter.name === 'kind');
  assert.deepEqual(filter.schema, academic.ScheduleRangeQuery.properties.kind);
  assert.deepEqual(filter.schema.enum, ['exam']);
});
