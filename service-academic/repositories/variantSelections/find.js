import db from '#db';

export default async (query, options) => db.VariantSelection.findOne({
  ...options?.sequelizeOptions,
  where: {
    assignmentId: query.assignmentId,
    userId: query.userId,
  },
});
