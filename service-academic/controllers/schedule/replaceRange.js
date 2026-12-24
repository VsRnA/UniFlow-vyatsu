import assertIntegrationClient from '#infrastructure/integrationClient.js';
import replaceRange from './srv/replaceRange.js';

export default ({ payload, context }) => {
  assertIntegrationClient(context, 'academic:schedule:replace');
  return replaceRange({
    groupCode: payload.groupCode,
    from: payload.from,
    to: payload.to,
    lessons: payload.lessons,
  });
};
