import db from '#db';

export default (query, options) => db.User.findByPk(query.userId, {
  ...options?.sequelizeOptions,
  attributes: ['avatar'],
});
