import db from '#db';

export default (query, options) => db.NotificationPreference.findAll({
  ...options?.sequelizeOptions,
  where: { userId: query.userId },
});
