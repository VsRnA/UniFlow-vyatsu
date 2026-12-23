import db from '#db';

export default async ({ clientId, dataset, idempotencyKey }) => db.IntegrationImport.findOne({
  where: { clientId, dataset, idempotencyKey },
});
