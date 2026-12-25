import { requestStudy } from '#infrastructure/study.js';

export function capabilities({ context }) {
  return requestStudy(context.user.id, '/capabilities');
}

export function upload({ context, headers, stream }) {
  return requestStudy(context.user.id, '/materials', {
    method: 'POST',
    headers: {
      'Content-Type': headers['content-type'],
      'Content-Length': headers['content-length'],
    },
    body: stream,
    duplex: 'half',
  });
}

export function create({ context, headers, payload }) {
  if (!headers['content-type']?.startsWith('application/json') || !headers['idempotency-key']) {
    throw Object.assign(new Error('Требуются JSON и Idempotency-Key'), { statusCode: 400, code: 'ERR_VALIDATION' });
  }
  return requestStudy(context.user.id, '/summaries', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': headers['idempotency-key'],
    },
    body: JSON.stringify({ material_ids: payload.material_ids }),
  });
}

function summaryPath(jobId) {
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(jobId)) {
    throw Object.assign(new Error('Некорректный ID задания'), { statusCode: 400, code: 'ERR_VALIDATION' });
  }
  return `/summaries/${jobId}`;
}

export function get({ context, params }) {
  return requestStudy(context.user.id, summaryPath(params.jobId));
}

export function cancel({ context, params }) {
  return requestStudy(context.user.id, summaryPath(params.jobId) + '/cancel', { method: 'POST' });
}
