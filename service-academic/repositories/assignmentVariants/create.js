import db from '#db';

export default async (data, options) => db.AssignmentVariant.create(data, options?.sequelizeOptions);
