import db from '#db';

export default async (query, options) => db.GradeRecord.findAll({
  ...options?.sequelizeOptions,
  where: {
    assignmentId: query.assignmentId,
    ...(query.userId !== undefined && { userId: query.userId }),
  },
  order: [['createdAt', 'DESC'], ['id', 'DESC']],
});
