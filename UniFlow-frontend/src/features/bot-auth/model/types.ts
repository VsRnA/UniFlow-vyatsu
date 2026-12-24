export type BotProvider = 'max' | 'vk' | 'telegram';
export type BotLaunch = { provider: BotProvider; launchData: string } | null;
