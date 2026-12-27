import db from '#db';

export default (data, options) => db.RevokedSession.upsert({
  digest: data.digest,
  expiresAt: data.expiresAt,
}, options?.sequelizeOptions);
