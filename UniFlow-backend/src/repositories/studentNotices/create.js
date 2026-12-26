import db from '#db';

export default (data, options) => db.StudentNotice.create(data, options?.sequelizeOptions);
