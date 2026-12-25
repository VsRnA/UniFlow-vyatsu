import createClaimCodeVerifier from '#services/createClaimCodeVerifier.js';
import verifyProviderLaunch from '#services/verifyProviderLaunch.js';
import { rIntegrationIdentities } from '#repos';

export default ({ payload, context }) => {
  const identity = verifyProviderLaunch({ provider: payload.provider, launchData: payload.launchData });
  return rIntegrationIdentities.claim({
    sourceId: 'vyatsu',
    email: payload.email,
    verifier: createClaimCodeVerifier({
      sourceId: 'vyatsu',
      email: payload.email,
      claimCode: payload.claimCode,
    }),
    provider: payload.provider,
    ...identity,
  }, { context: { requestId: context.requestId } });
};
