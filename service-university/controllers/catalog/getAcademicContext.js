import assertIntegrationClient from '#infrastructure/integrationClient.js';
import { rCatalog } from '#repositories';

export default async ({ payload, context }) => {
  const claims = assertIntegrationClient(context, 'university:people:context:read');
  if (payload.sourceId !== claims.clientId) {
    const error = new Error('Источник данных не соответствует клиенту интеграции');
    error.code = 'ERR_FORBIDDEN';
    throw error;
  }

  const result = await rCatalog.getAcademicContext(payload);
  if (!result?.memberships.length) {
    const error = new Error('Активная вузовская группа студента не найдена');
    error.code = 'ERR_NOT_FOUND';
    throw error;
  }
  return result;
};
