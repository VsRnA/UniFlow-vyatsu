import db from '#db';

export default async (data, options) => db.Assignment.create(data, options?.sequelizeOptions);
