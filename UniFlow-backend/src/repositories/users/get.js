import { NotFoundError } from '#errors';
import findUserByIdWithRoles from './find.js';

export default async (id, options) => {
  const user = await findUserByIdWithRoles(id, options);
  if (!user) {
    throw new NotFoundError('Пользователь не найден', {
      data: {
        id,
      },
    });
  }
  return user;
};
