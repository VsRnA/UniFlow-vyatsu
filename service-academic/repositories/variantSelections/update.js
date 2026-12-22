import db from '#db';

export default async ({ id, variantId, assignedByUserId }, options) => db.VariantSelection.update({
  variantId,
  assignedByUserId,
}, {
  ...options?.sequelizeOptions,
  where: { id },
});
