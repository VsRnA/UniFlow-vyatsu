import db from '#db';

export default (id) => db.ThreadMessage.findByPk(id);
