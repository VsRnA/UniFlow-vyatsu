import { Op } from 'sequelize';
import db from '#db';

export default (query, options) => {
  const where = {};
  if (query.id !== undefined) where.id = query.id;
  if (query.quizId !== undefined) where.quizId = query.quizId;
  if (query.userId !== undefined) where.userId = query.userId;
  if (query.activeAt) {
    where.score = null;
    where.deadline = {
      [Op.gt]: query.activeAt,
    };
  }
  return db.QuizAttempt.findOne({
    order: [['id', 'DESC']],
    ...options?.sequelizeOptions,
    where,
  });
};
