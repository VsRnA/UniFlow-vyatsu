import db from '#db';

export default async (id, options) => db.Course.findByPk(id, options?.sequelizeOptions);
