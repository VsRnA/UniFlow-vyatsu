import db from '#db';

export default ({ userId }, options) => db.ExternalIdentity.findAll({
  ...options?.sequelizeOptions,
  attributes: ['provider', 'notificationsEnabled'],
  where: { userId },
  order: [['provider', 'ASC']],
});
