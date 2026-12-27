import db from '#db';

export default (query, options) => db.RevokedSession.findByPk(query.digest, options?.sequelizeOptions);
