import db from '#db';

export default async (variantId, options) => db.VariantSelection.count({
  ...options?.sequelizeOptions,
  where: { variantId },
});
