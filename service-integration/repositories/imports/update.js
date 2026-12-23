import db from '#db';

export default async ({ id, values }) => {
  const [updatedCount] = await db.IntegrationImport.update(values, { where: { id } });
  return updatedCount > 0;
};
