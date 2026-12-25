import verifyProviderLaunch from '#services/verifyProviderLaunch.js';
import { rIntegrationIdentities } from '#repos';

export default ({ payload, context }) => {
  const identity = verifyProviderLaunch({ provider: payload.provider, launchData: payload.launchData });
  return rIntegrationIdentities.authenticate({
    provider: payload.provider,
    ...identity,
  }, { context: { requestId: context.requestId } });
};
