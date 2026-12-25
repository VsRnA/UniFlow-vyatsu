import chat from '#controllers/assistant/chat.js';

import * as study from '#controllers/assistant/study.js';

const studyRoutes = [
  { verb: 'get', path: '/capabilities', handler: study.capabilities },
  { verb: 'post', path: '/materials', handler: study.upload, streamUpload: true, statusCode: 201 },
  { verb: 'post', path: '/summaries', handler: study.create, statusCode: 202 },
  { verb: 'get', path: '/summaries/:jobId', handler: study.get },
  { verb: 'post', path: '/summaries/:jobId/cancel', handler: study.cancel },
].map((route) => ({ ...route, path: `/study/v1${route.path}`, authedOnly: true, noStore: true }));

export default [...studyRoutes, {
  verb: 'post',
  path: '/assistant/v1/chat',
  handler: chat,
  authedOnly: true,
}];
