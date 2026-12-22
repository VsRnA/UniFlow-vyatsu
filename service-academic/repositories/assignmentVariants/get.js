import db from '#db';

export default async (id, options) => db.AssignmentVariant.findByPk(id, options?.sequelizeOptions);
