import signIntegrationAssertion from '#infrastructure/signIntegrationAssertion.js';
import config from '#config';

const CLIENT_ID = 'vyatsu';

export default async ({ path, scope, requestId, body }) => {
  const response = await fetch(new URL(path, config.BACKEND_API_URL), {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-integration-assertion': signIntegrationAssertion({
        clientId: CLIENT_ID,
        scope,
        requestId,
        method: 'POST',
        path,
        body,
      }),
      'x-request-id': requestId,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  if (response.ok) {
    const envelope = await response.json();
    if (!Object.hasOwn(envelope, 'data')) throw new Error('Invalid Backend response');
    return envelope.data;
  }

  const responseBody = await response.json().catch(() => null);
  const safeStatus = [400, 401, 403, 404, 409, 429].includes(response.status);
  const error = new Error(safeStatus ? responseBody?.error?.message || 'Запрос отклонён' : 'Backend internal operation failed');
  error.code = safeStatus ? responseBody?.error?.code || 'ERR_UPSTREAM' : 'ERR_UPSTREAM';
  error.statusCode = safeStatus ? response.status : 503;
  throw error;
};
