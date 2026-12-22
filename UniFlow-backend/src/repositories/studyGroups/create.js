import db from '#db';
import { ConflictError } from '#errors';

export default async ({ code, name }, options) => {
  try {
    return await db.StudyGroup.create({ code, name }, options?.sequelizeOptions);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      throw new ConflictError('Учебная группа с таким кодом уже существует');
    }
    throw error;
  }
};
