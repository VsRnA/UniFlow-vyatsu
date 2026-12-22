import db from '#db';

export default async (records, options) => db.Schedule.bulkCreate(records, {
  ...options?.sequelizeOptions,
  returning: true,
});
