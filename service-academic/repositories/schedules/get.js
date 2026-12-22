import db from '#db';

export default async (id, options) => db.Schedule.findByPk(id, options?.sequelizeOptions);
