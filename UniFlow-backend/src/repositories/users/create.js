import db from '#db';
import { ConflictError } from '#errors';

export default async ({
  email,
  passwordHash,
  roleId,
  firstName,
  lastName,
  middleName,
}, options) => {
  try {
    return await db.User.create({
      email,
      passwordHash,
      roleId,
      firstName,
      lastName,
      middleName,
    }, options?.sequelizeOptions);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      throw new ConflictError('Пользователь с таким email уже существует');
    }
    throw error;
  }
};
