import assertIntegrationClient from '#infrastructure/integrationClient.js';
import assertSourceIdMatchesClient from './lib/authorization.js';
import importBatch from './srv/importBatch.js';

export default async ({ payload, context }) => {
  const claims = assertIntegrationClient(context, 'university:catalog:import');
  assertSourceIdMatchesClient(payload.sourceId, claims.clientId);

  return importBatch({
    sourceId: payload.sourceId,
    dataset: payload.dataset,
    sourceVersion: payload.sourceVersion,
    scope: payload.scope,
    records: payload.records,
  });
};
