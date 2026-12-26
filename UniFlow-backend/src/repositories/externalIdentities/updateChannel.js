import db, { Op } from '#db';

export default ({ userId, provider, enabled }, options) => db.ExternalIdentity.update(
  {
    notificationsEnabled: enabled,
  },
  {
    ...options?.sequelizeOptions,
    where: {
      externalUserId: {
        [Op.ne]: null,
      },
      userId,
      provider,
    },
  },
);
