import db from '#db';

export default async (id, data, options) => {
  const submission = await db.Submission.findByPk(id, options?.sequelizeOptions);
  if (!submission) return null;
  return submission.update(data, options?.sequelizeOptions);
};
