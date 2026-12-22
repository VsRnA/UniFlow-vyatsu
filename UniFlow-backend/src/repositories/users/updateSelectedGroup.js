import db from '#db';
import { NotFoundError } from '#errors';

export default async ({ userId, groupId }, options) => {
  const user = await db.User.findByPk(userId, options?.sequelizeOptions);
  if (!user) {
    throw new NotFoundError('Пользователь не найден', {
      data: { userId },
    });
  }

  await db.User.update({
    selectedGroupId: groupId,
  }, {
    ...options?.sequelizeOptions,
    where: { id: userId },
  });

  return db.User.findByPk(userId, options?.sequelizeOptions);
};
