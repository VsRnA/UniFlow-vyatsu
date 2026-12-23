import verifyProviderLaunch from '#lib/verifyProviderLaunch.js';
import createClaimCodeVerifier from '#lib/claimCodeVerifier.js';
import backendInternalRequest from '#lib/backendInternalRequest.js';

export default async ({ payload, context }) => {
  const identity = verifyProviderLaunch({ provider: payload.provider, launchData: payload.launchData });
  const verifier = createClaimCodeVerifier({
    sourceId: 'vyatsu',
    email: payload.email,
    claimCode: payload.claimCode,
  });
  return backendInternalRequest({
    path: '/api/internal/integration/v1/identities/claim',
    scope: 'backend:identities:claim',
    requestId: context.requestId,
    body: {
      sourceId: 'vyatsu',
      email: payload.email,
      verifier,
      provider: payload.provider,
      ...identity,
    },
  });
};
