import nats from '#infrastructure/nats.js';
import verifyProviderLaunch from '#lib/verifyProviderLaunch.js';
import createClaimCodeVerifier from '#lib/claimCodeVerifier.js';

export default async ({ payload, context }) => {
  const identity = verifyProviderLaunch({ provider: payload.provider, launchData: payload.launchData });
  const verifier = createClaimCodeVerifier({
    sourceId: 'vyatsu',
    email: payload.email,
    claimCode: payload.claimCode,
  });
  return nats.request('backend.identities.v1.claim', {
    payload: {
      sourceId: 'vyatsu',
      email: payload.email,
      verifier,
      provider: payload.provider,
      ...identity,
    },
    context: { requestId: context.requestId },
  });
};
