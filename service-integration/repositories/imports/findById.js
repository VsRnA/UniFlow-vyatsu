import db from '#db';

export default async ({ id, clientId }) => db.IntegrationImport.findOne({
  where: { id, clientId },
});
