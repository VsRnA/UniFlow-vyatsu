import db from '#db';

export default async (data) => db.Announcement.create(data);
