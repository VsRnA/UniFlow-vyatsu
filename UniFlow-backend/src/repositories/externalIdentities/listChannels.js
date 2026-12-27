import db, { Op } from '#db';

export default ({ userId }, options) => db.ExternalIdentity.findAll({
  ...options?.sequelizeOptions,
  attributes: ['id', 'provider', 'notificationsEnabled'],
  where: {
    externalUserId: {
      [Op.ne]: null,
    },
    userId,
  },
  order: [['provider', 'ASC']],
});
