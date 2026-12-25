import nats from '#infrastructure/nats.js';
import verifyProviderLaunch from '#lib/verifyProviderLaunch.js';

export default async ({ payload, context }) => {
  const identity = verifyProviderLaunch({ provider: payload.provider, launchData: payload.launchData });
  return nats.request('backend.identities.v1.authenticate', {
    payload: { provider: payload.provider, ...identity },
    context: { requestId: context.requestId },
  });
};
