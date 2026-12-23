import verifyProviderLaunch from '#lib/verifyProviderLaunch.js';
import backendInternalRequest from '#lib/backendInternalRequest.js';

export default async ({ payload, context }) => {
  const identity = verifyProviderLaunch({ provider: payload.provider, launchData: payload.launchData });
  return backendInternalRequest({
    path: '/api/internal/integration/v1/identities/authenticate',
    scope: 'backend:identities:authenticate',
    requestId: context.requestId,
    body: { provider: payload.provider, ...identity },
  });
};
