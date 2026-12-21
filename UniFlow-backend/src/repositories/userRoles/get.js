import db from '#db';
import { NotFoundError } from '#errors';

export default async (keyWord, options) => {
  const userRole = await db.UserRole.findOne({
    ...options?.sequelizeOptions,
    where: {
      keyWord,
    },
  });
  if (!userRole) {
    throw new NotFoundError('Роль пользователя не найдена', {
      data: {
        keyWord,
      },
    });
  }
  return userRole;
};
