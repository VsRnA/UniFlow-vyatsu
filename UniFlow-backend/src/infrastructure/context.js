import { AsyncLocalStorage } from 'node:async_hooks';

export const requestContextStorage = new AsyncLocalStorage();

export function createContextObject({ requestId, userId } = {}) {
  return {
    requestId,
    session: {
      user: userId ? {
        id: userId,
      } : null,
    },
  };
}

export function contextHook() {
  return requestContextStorage.getStore() || {};
}
