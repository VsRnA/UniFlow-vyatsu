import { createHmac, timingSafeEqual } from 'node:crypto';
import config from '#config';

export default (context) => {
  const unauthorized = () => {
    const error = new Error('Authenticated administrator context is required');
    error.code = 'ERR_UNAUTHORIZED';
    throw error;
  };
  const token = context?.userAssertion;
  if (typeof token !== 'string') unauthorized();

  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) unauthorized();

  const expected = createHmac('sha256', config.SERVICE_USER_CONTEXT_SECRET)
    .update(payload)
    .digest();
  const actual = Buffer.from(signature, 'base64url');
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) unauthorized();

  let assertion;
  try {
    assertion = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    unauthorized();
  }

  const now = Math.floor(Date.now() / 1000);
  if (
    assertion.audience !== 'uniflow-internal-services'
    || !Number.isInteger(assertion.userId)
    || !assertion.roles?.includes('admin')
    || assertion.expiresAt <= now
    || assertion.issuedAt > now + 5
    || assertion.expiresAt - assertion.issuedAt > 60
    || assertion.requestId !== context.requestId
  ) {
    unauthorized();
  }

  return assertion.userId;
};
