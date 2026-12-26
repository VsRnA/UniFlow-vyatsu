import db from '#db';

export default (data, options) => db.QuizAttempt.update(data.values, {
  ...options?.sequelizeOptions,
  where: data.where,
});
