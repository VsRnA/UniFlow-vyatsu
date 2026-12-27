import { createContext, useContext } from 'react';
import type { useBotAuth } from './useBotAuth';

type BotSession = Pick<ReturnType<typeof useBotAuth>, 'sessionToken' | 'invalidateSession'> & { signOutNotice: string };

export const BotSessionContext = createContext<BotSession | null>(null);

export function useBotSession() {
  const session = useContext(BotSessionContext);
  if (!session) throw new Error('Для доступа к сессии нужен BotSessionContext.Provider');
  return session;
}
