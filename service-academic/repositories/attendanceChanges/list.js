import db from '#db';

export default async ({ sessionId, userId }, options) => db.AttendanceChange.findAll({
  ...options?.sequelizeOptions,
  where: { sessionId, ...(userId !== undefined && { userId }) },
  order: [['createdAt', 'ASC'], ['id', 'ASC']],
});
