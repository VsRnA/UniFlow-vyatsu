import { AsyncLocalStorage } from 'node:async_hooks';

export const contextStorage = new AsyncLocalStorage();

export function contextHook() {
  const context = contextStorage.getStore();
  if (!context) return {};

  return {
    requestId: context.requestId,
    session: context.session,
  };
}
