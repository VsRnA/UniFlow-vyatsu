import db from '#db';

export default async (assignmentId, options) => db.AssignmentVariant.findAll({
  ...options?.sequelizeOptions,
  where: { assignmentId },
  order: [['id', 'ASC']],
});
