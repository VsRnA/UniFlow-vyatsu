import db from '#db';

export default async (query, options) => db.Course.findAll({
  ...options?.sequelizeOptions,
  where: {
    groupCode: query.groupCode,
    isActive: true,
  },
  order: [['name', 'ASC'], ['id', 'ASC']],
});
