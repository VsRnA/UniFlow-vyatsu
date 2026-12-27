import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import config from '#config/config.js';
import { rUsers } from '#repos';
import { UnauthorizedError } from '#errors';

export default async ({ payload }) => {
  const user = await rUsers.findByEmail(payload.email.trim().toLowerCase());
  if (!user?.passwordHash || !(await bcrypt.compare(payload.password, user.passwordHash))) {
    throw new UnauthorizedError('Неверный email или пароль');
  }

  const roles = user.userRoles.map(({ keyWord }) => keyWord);
  const token = jwt.sign({ userId: user.id }, config.jwtSecret, {
    jwtid: randomUUID(),
    expiresIn: config.jwtExpiresIn,
  });

  return {
    token,
    tokenType: 'JWT',
    expiresIn: config.jwtExpiresIn,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      middleName: user.middleName,
      selectedGroupId: user.selectedGroupId,
      selectedGroup: user.selectedGroup ? {
        id: user.selectedGroup.id,
        code: user.selectedGroup.code,
        name: user.selectedGroup.name,
      } : null,
      roles,
    },
  };
};
