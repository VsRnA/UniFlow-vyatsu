import db from '#db';

export default (rows, options) => db.StudentNotice.bulkCreate(rows, options?.sequelizeOptions);
