import assertIntegrationClient from '#infrastructure/integrationClient.js';
import sync from './srv/sync.js';

export default ({ payload, context }) => {
  assertIntegrationClient(context, 'academic:courses:sync');
  return sync(payload.courses);
};
