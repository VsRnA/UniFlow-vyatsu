import { createHmac, timingSafeEqual } from 'node:crypto';
import config from '#config';

export default (context, requiredScope) => {
  const unauthorized = () => {
    const error = new Error('Authenticated integration context is required');
    error.code = 'ERR_UNAUTHORIZED';
    throw error;
  };
  const token = context?.integrationAssertion;
  if (typeof token !== 'string') unauthorized();

  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) unauthorized();

  const expected = createHmac('sha256', config.INTEGRATION_SERVICE_CONTEXT_SECRET)
    .update(payload)
    .digest();
  const actual = Buffer.from(signature, 'base64url');
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) unauthorized();

  let claims;
  try {
    claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    unauthorized();
  }

  const now = Math.floor(Date.now() / 1000);
  if (
    claims.audience !== 'uniflow-internal-services'
    || claims.clientId !== 'vyatsu'
    || !Array.isArray(claims.scopes)
    || !claims.scopes.includes(requiredScope)
    || !Number.isInteger(claims.issuedAt)
    || !Number.isInteger(claims.expiresAt)
    || typeof claims.requestId !== 'string'
    || claims.expiresAt <= now
    || claims.issuedAt > now + 5
    || claims.expiresAt - claims.issuedAt > 30
    || claims.requestId !== context.requestId
  ) {
    unauthorized();
  }

  return claims;
};
