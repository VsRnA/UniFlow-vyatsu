import { createHmac } from 'node:crypto';
import config from '#config';

export default ({ clientId, scope, requestId, method, path, body }) => {
  const issuedAt = Math.floor(Date.now() / 1000);
  const claims = {
    audience: 'uniflow-internal-services',
    clientId,
    scopes: [scope],
    requestId,
    ...(method && path ? {
      method: method.toUpperCase(),
      path,
      bodyHash: createHmac('sha256', config.INTEGRATION_SERVICE_CONTEXT_SECRET)
        .update(JSON.stringify(body ?? {}))
        .digest('hex'),
    } : {}),
    issuedAt,
    expiresAt: issuedAt + 30,
  };
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const signature = createHmac('sha256', config.INTEGRATION_SERVICE_CONTEXT_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
};
