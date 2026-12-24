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
  return apiRequest<BotSession>(`/bot/v1/identities/${operation}`, { method: 'POST', body: payload });
}

export const authenticateBotIdentity = (payload: BotIdentityInput) => postIdentity('authenticate', payload);

export const claimBotIdentity = (payload: BotIdentityInput & { email: string; claimCode: string }) => postIdentity('claim', payload);

