import db from '#db';

export default (data, options) => db.Quiz.create(data, options?.sequelizeOptions);
