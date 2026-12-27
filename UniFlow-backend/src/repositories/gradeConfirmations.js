import db from '#db';

export const list = ({ userId, groupId }, options) => db.GradeConfirmation.findAll({
  where: { userId, groupId }, ...options?.sequelizeOptions,
});

export const create = (values, options) => db.GradeConfirmation.create(values, options.sequelizeOptions);
