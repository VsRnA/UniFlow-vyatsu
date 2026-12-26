import db from '#db';

export default (data, options) => db.FinalResult.create(data, options?.sequelizeOptions);
