import db from '#db';

export default (query, options) => {
  const where = {};
  if (query.id !== undefined) where.id = query.id;
  if (query.quizId !== undefined) where.quizId = query.quizId;
  if (query.userId !== undefined) where.userId = query.userId;
  return db.QuizAttempt.findAll({
    ...options?.sequelizeOptions,
    where,
    order: [['id', 'DESC']],
  });
};
