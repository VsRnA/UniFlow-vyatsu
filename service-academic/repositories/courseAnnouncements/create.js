import db from '#db';

export default async (data, options) => db.CourseAnnouncement.create(data, options?.sequelizeOptions);
