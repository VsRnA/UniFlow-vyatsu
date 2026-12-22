import db from '#db';

export default async (data, options) => db.CourseMaterial.create(data, options?.sequelizeOptions);
