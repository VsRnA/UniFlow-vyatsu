import db from '#db';

export default async (data, options) => db.AttendanceSession.create(data, options?.sequelizeOptions);
