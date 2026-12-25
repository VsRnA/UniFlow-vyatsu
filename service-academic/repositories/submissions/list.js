import db from '#db';

export default async (query, options) => db.Submission.findAll({
  ...options?.sequelizeOptions,
  where: {
    ...(query.assignmentId && { assignmentId: query.assignmentId }),
    ...(query.userId && { userId: query.userId }),
  },
  order: [['createdAt', 'DESC'], ['id', 'DESC']],
});
