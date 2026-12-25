export { authenticateBotIdentity, claimBotIdentity } from './api/bot-auth';
export type { BotIdentityInput } from './api/bot-auth';
export { useBotAuth } from './model/useBotAuth';
export type { BotLaunch, BotProvider } from './model/types';
export { default as BotAuthGate } from './ui/BotAuthGate';
export { BotSessionContext, useBotSession } from './model/botSession';
