import db from '#db';

export default (data, options) => db.StudentThread.update(data.values, {
  ...options?.sequelizeOptions,
  where: data.where,
});
