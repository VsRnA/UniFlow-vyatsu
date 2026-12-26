import db from '#db';

export default (data, options) => db.StudentThread.create(data, options?.sequelizeOptions);
