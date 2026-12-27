import db from '#db';

export default (data, options) => db.NotificationPreference.upsert({
  userId: data.userId,
  code: data.code,
  enabled: data.enabled,
}, options?.sequelizeOptions);
