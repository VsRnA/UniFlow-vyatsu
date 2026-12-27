import db, { Op } from '#db';

export default (query, options) => db.RevokedSession.destroy({
  ...options?.sequelizeOptions,
  where: { expiresAt: { [Op.lt]: query.before } },
});
