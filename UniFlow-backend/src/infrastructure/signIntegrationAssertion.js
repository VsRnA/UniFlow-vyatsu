import { createHmac } from 'node:crypto';
import config from '#config/config.js';

export default ({ scope, requestId }) => {
  const issuedAt = Math.floor(Date.now() / 1000);
  const claims = {
    audience: 'uniflow-internal-services',
    clientId: 'vyatsu',
    scopes: [scope],
    requestId,
    issuedAt,
    expiresAt: issuedAt + 30,
  };
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const signature = createHmac('sha256', config.integrationServiceContextSecret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
};
