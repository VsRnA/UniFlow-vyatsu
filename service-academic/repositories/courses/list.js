import db from '#db';

export default async (query, options) => db.Course.findAll({
  ...options?.sequelizeOptions,
  where: {
    groupCode: query.groupCode,
    isActive: true,
  },
  order: [['displayOrder', 'ASC NULLS LAST'], ['name', 'ASC'], ['id', 'ASC']],
});
