import bcrypt from 'bcrypt';
import db from '#db';
import { rUsers, rUserRoles, rUserRoleAssignments } from '#repos';

export default async ({ payload }) => {
  const {
    password,
    ...userFields
  } = payload;
  const userData = {
    ...userFields,
    email: payload.email.trim().toLowerCase(),
    firstName: payload.firstName.trim(),
    lastName: payload.lastName.trim(),
    middleName: payload.middleName?.trim() || null,
    passwordHash: await bcrypt.hash(password, 12),
  };

  return db.sequelize.transaction(async (transaction) => {
    const options = {
      sequelizeOptions: {
        transaction,
      },
    };
    const userRole = await rUserRoles.get('user', options);
    const createdUser = await rUsers.create({
      ...userData,
      roleId: userRole.id,
    }, options);
    await rUserRoleAssignments.create({
      userId: createdUser.id,
      roleIds: [userRole.id],
    }, options);

    const user = await rUsers.get(createdUser.id, options);
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      middleName: user.middleName,
      roles: user.userRoles.map(({ keyWord }) => keyWord),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  });
};
