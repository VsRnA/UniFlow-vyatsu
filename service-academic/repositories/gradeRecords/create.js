import db from '#db';

export default async (data, options) => db.GradeRecord.create(data, options?.sequelizeOptions);
