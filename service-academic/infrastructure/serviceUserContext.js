import { createHmac, timingSafeEqual } from 'node:crypto';
import config from '#config';

export default (context) => {
  const unauthorized = () => {
    const error = new Error('Authenticated user context is required');
    error.code = 'ERR_UNAUTHORIZED';
    throw error;
  };
  const token = context?.userAssertion;
  if (typeof token !== 'string') unauthorized();

  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) {
    unauthorized();
  }

  const expected = createHmac('sha256', config.SERVICE_USER_CONTEXT_SECRET)
    .update(payload)
    .digest();
  let actual;
  try {
    actual = Buffer.from(signature, 'base64url');
  } catch {
    unauthorized();
  }
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    unauthorized();
  }

  let assertion;
  try {
    assertion = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    throw new Error('Invalid authenticated user context');
  }

  const now = Math.floor(Date.now() / 1000);
  if (
    assertion.audience !== 'uniflow-internal-services'
    || !Number.isInteger(assertion.userId)
    || !Array.isArray(assertion.roles)
    || assertion.expiresAt <= now
    || assertion.issuedAt > now + 5
    || assertion.expiresAt - assertion.issuedAt > 60
    || assertion.requestId !== context.requestId
  ) {
    unauthorized();
  }

  return {
    userId: assertion.userId,
    roles: assertion.roles,
  };
};
