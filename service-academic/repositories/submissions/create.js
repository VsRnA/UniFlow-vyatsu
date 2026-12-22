import db from '#db';

export default async (data, options) => db.Submission.create(data, options?.sequelizeOptions);
