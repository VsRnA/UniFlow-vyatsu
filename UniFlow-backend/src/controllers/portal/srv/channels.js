import { NotFoundError, UnauthorizedError } from '#errors';
import { rExternalIdentities } from '#repos';

export async function listChannels({ userId }) {
  const identities = await rExternalIdentities.listChannels({
    userId,
  });
  const channels = new Map();
  for (const { provider, notificationsEnabled } of identities) {
    if (['telegram', 'max', 'vk'].includes(provider)) {
      channels.set(provider, (channels.get(provider) ?? true) && notificationsEnabled);
    }
  }
  return Array.from(channels, ([provider, enabled]) => ({
    provider,
    enabled,
  }));
}

export async function setChannel({ userId }, { provider, enabled }) {
  await rExternalIdentities.updateChannel({
    userId,
    provider,
    enabled,
  });
  const channels = await listChannels({
    userId,
  });
  if (!channels.some((channel) => channel.provider === provider)) throw new NotFoundError();
  return channels;
}

export async function signOut({ userId, identityId }) {
  if (!identityId || !await rExternalIdentities.detach({
    userId,
    identityId,
  })) {
    throw new UnauthorizedError('Откройте приложение заново через мессенджер');
  }
  return {
    signedOut: true,
  };
}
