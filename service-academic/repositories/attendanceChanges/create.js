import db from '#db';

export default async (data, options) => db.AttendanceChange.create(data, options?.sequelizeOptions);
