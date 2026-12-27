import test from 'node:test';
import assert from 'node:assert/strict';
import RefParser from 'json-schema-ref-parser';
import { loadOpenapiRoutes, validateRequest } from '../src/lib/openapi.js';

const routes = await loadOpenapiRoutes('src/docs/openapi.yml');
const nats = await RefParser.dereference('../service-academic/schemas/nats/openapi.yml');

for (const [operationId, subject, params, payload] of [
  ['updateCourseMaterial', 'academic.courseMaterials.v1.update', {
    courseId: '4',
    materialId: '5',
  },
  {
    title: 'Тема',
    description: null,
    recipientIds: [9],
  }],
  ['removeCourseMaterial', 'academic.courseMaterials.v1.remove', {
    courseId: '4',
    materialId: '5',
  }],
  ['updateCourseAssignment', 'academic.assignments.v1.update', {
    courseId: '4',
    assignmentId: '6',
  },
  {
    title: 'Лабораторная',
    instructions: 'Решите задание',
    allowResubmission: false,
    dueAt: '2027-01-21T18:00:00Z',
  }],
]) {
  test(`${operationId} · REST validation and NATS command`, () => {
    const route = routes.find((item) => item.operationId === operationId);
    const validate = (body) => validateRequest({
      params: {
        ...params,
      },
      headers: {
        'content-type': 'application/json',
      },
      payload: body,
    }, route);
    const request = validate(payload);
    assert.equal(request.params.courseId, 4);
    const operation = nats.paths[subject].request;
    assert.equal(operation.operationId, operationId);
    const { schema } = operation.requestBody.content['application/json'];
    assert.deepEqual(schema.required.slice().sort(), Object.keys({
      ...params,
      ...payload,
    }).sort());
    assert.equal(schema.additionalProperties, false);
    if (payload) {
      assert.throws(() => validate({
        ...payload,
        teacherUserId: 5,
      }));
      assert.throws(() => validate({
        ...payload,
        title: '   ',
      }));
    }
    if (operationId === 'updateCourseMaterial') {
      validate({
        ...payload,
        recipientIds: null,
      });
      for (const recipientIds of [[], [0], [1, 1], ['abc']]) {
        assert.throws(() => validate({
          ...payload,
          recipientIds,
        }));
      }
    }
  });
}
