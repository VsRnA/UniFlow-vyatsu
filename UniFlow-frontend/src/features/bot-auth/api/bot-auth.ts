import { apiRequest } from '../../../shared/api/client';

export type BotIdentityInput = {
  provider: 'max' | 'vk' | 'telegram';
  launchData: string;
};

type BotSession = {
  token: string;
  tokenType: string;
  expiresIn: string | number;
};

async function postIdentity(operation: 'authenticate' | 'claim', payload: BotIdentityInput & { email?: string; claimCode?: string }) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  try {
    return await apiRequest<BotSession>(`/bot/v1/identities/${operation}`, {
      method: 'POST', body: payload, signal: controller.signal,
    });
  } catch (error) {
    if (controller.signal.aborted) throw new Error('Сервер не ответил за 15 секунд. Откройте приложение заново.');
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

export const authenticateBotIdentity = (payload: BotIdentityInput) => postIdentity('authenticate', payload);

export const claimBotIdentity = (payload: BotIdentityInput & { email: string; claimCode: string }) => postIdentity('claim', payload);


export const disconnectMessenger = (token: string, signal: AbortSignal) =>
  apiRequest<{ signedOut: true }>('/portal/v1/channels/current', { method: 'DELETE', token, signal });
