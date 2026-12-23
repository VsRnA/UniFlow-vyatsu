import assertIntegrationClient from '#infrastructure/integrationClient.js';
import importBatch from './srv/importBatch.js';

export default async ({ payload, context }) => {
  const claims = assertIntegrationClient(context, 'university:catalog:import');
  if (payload.sourceId !== claims.clientId) {
    const error = new Error('Источник данных не соответствует клиенту интеграции');
    error.code = 'ERR_FORBIDDEN';
    throw error;
  }

  return importBatch({
    sourceId: payload.sourceId,
    dataset: payload.dataset,
    sourceVersion: payload.sourceVersion,
    scope: payload.scope,
    records: payload.records,
  });
};
