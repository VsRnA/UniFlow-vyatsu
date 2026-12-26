import db from '#db';

export default (data, options) => db.QuizAttempt.create(data, options?.sequelizeOptions);
