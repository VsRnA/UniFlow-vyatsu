import { ForbiddenError } from '#errors';
import { rQuizAttempts } from '#repos';
import chat from '#controllers/assistant/chat.js';

import * as study from '#controllers/assistant/study.js';

function outsideAttempt(handler) {
  return async (request) => {
    const userId = request.context.user.id;
    const active = await rQuizAttempts.find({
      userId,
      activeAt: new Date(),
    });
    if (active) throw new ForbiddenError('Помощник на паузе до завершения теста');
    return handler(request);
  };
}

const studyRoutes = [
  {
    verb: 'get',
    path: '/capabilities',
    handler: outsideAttempt(study.capabilities),
  },
  {
    verb: 'post',
    path: '/materials',
    handler: outsideAttempt(study.upload),
    streamUpload: true,
    statusCode: 201,
  },
  {
    verb: 'post',
    path: '/summaries',
    handler: outsideAttempt(study.create),
    statusCode: 202,
  },
  {
    verb: 'get',
    path: '/summaries/:jobId',
    handler: outsideAttempt(study.get),
  },
  {
    verb: 'post',
    path: '/summaries/:jobId/cancel',
    handler: outsideAttempt(study.cancel),
  },
].map((route) => ({
  ...route,
  path: `/study/v1${route.path}`,
  authedOnly: true,
  noStore: true,
}));

export default [...studyRoutes, {
  verb: 'post',
  path: '/assistant/v1/chat',
  handler: outsideAttempt(chat),
  authedOnly: true,
}];
