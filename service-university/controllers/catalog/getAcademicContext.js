import assertIntegrationClient from '#infrastructure/integrationClient.js';
import { rCatalog } from '#repositories';
import assertSourceIdMatchesClient from './lib/authorization.js';

export default async ({ payload, context }) => {
  const claims = assertIntegrationClient(context, 'university:people:context:read');
  assertSourceIdMatchesClient(payload.sourceId, claims.clientId);

  const result = await rCatalog.getAcademicContext(payload);
  if (!result?.memberships.length) {
    const error = new Error('Активная вузовская группа студента не найдена');
    error.code = 'ERR_NOT_FOUND';
    throw error;
  }
  return result;
};
