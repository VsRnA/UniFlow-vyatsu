import db from '#db';

export default (data, options) => db.ThreadMessage.create(data, options?.sequelizeOptions);
