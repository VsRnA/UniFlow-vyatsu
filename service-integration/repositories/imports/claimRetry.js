import db from '#db';

export default async (id) => {
  const [updatedCount] = await db.IntegrationImport.update({
    status: 'processing',
    result: null,
  }, {
    where: { id, status: 'failed' },
  });
  return updatedCount === 1;
};
