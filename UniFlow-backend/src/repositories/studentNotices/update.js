import db from '#db';

export default (data, options) => db.StudentNotice.update(data.values, {
  ...options?.sequelizeOptions,
  where: data.where,
});
