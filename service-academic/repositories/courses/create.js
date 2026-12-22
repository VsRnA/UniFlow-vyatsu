import db from '#db';

export default async (data, options) => db.Course.create(data, options?.sequelizeOptions);
