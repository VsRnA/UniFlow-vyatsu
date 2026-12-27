import db from '#db';

export default async ({ subjects }, options) => db.ExamQuestion.findAll({
  ...options?.sequelizeOptions,
  where: { subject: subjects },
  order: [['subject', 'ASC'], ['position', 'ASC']],
});
