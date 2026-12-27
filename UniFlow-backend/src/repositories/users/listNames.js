import db from '#db';

export default async ({ ids }, options) => db.User.findAll({
  ...options?.sequelizeOptions,
  attributes: ['id', 'firstName', 'middleName', 'lastName'],
  where: { id: ids },
});
