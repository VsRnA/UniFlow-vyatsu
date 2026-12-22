import db from '#db';

export default async (id, data, options) => {
  const session = await db.AttendanceSession.findByPk(id, options?.sequelizeOptions);
  if (!session) return null;
  return session.update(data, options?.sequelizeOptions);
};
