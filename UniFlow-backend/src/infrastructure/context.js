import { AsyncLocalStorage } from 'node:async_hooks';
import { createHmac } from 'node:crypto';
import config from '#config/config.js';

export const requestContextStorage = new AsyncLocalStorage();

export function createContextObject({ requestId, userId, roles = [] } = {}) {
  return {
    requestId,
    session: {
      user: userId ? {
        id: userId,
        roles,
      } : null,
    },
  };
}

export function contextHook() {
  const context = requestContextStorage.getStore() || {};
  const userId = context.session?.user?.id;
  if (!userId) return context;

  const issuedAt = Math.floor(Date.now() / 1000);
  const assertionPayload = Buffer.from(JSON.stringify({
    userId,
    roles: context.session.user.roles,
    requestId: context.requestId,
    audience: 'uniflow-internal-services',
    issuedAt,
    expiresAt: issuedAt + 60,
  })).toString('base64url');
  const signature = createHmac('sha256', config.serviceUserContextSecret)
    .update(assertionPayload)
    .digest('base64url');

  return {
    ...context,
    userAssertion: `${assertionPayload}.${signature}`,
  };
}
