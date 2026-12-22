import db from '#db';
import { ConflictError } from '#errors';

export default async ({ userId, groupId, role, assignedByUserId }, options) => {
  try {
    return await db.UserGroupMembership.create({
      userId,
      groupId,
      role,
      assignedByUserId,
    }, options?.sequelizeOptions);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      throw new ConflictError('Пользователь уже состоит в учебной группе');
    }
    throw error;
  }
};
