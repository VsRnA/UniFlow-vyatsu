import db from '#db';

export default (query, options) => db.NotificationCategory.findAll({
  ...options?.sequelizeOptions,
  order: [['position', 'ASC']],
});
