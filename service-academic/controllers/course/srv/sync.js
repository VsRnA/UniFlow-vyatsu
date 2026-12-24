import { rCourses } from '#repositories';
import { sequelize } from '#db';
import { ValidationError } from '#errors';

export default (courses) => sequelize.transaction(async (transaction) => {
  const options = { sequelizeOptions: { transaction } };
  for (const course of courses) {
    const saved = await rCourses.sync(course, options);
    if (!saved) throw new ValidationError('Для другой группы требуется новое назначение');
  }
  return { count: courses.length };
});
