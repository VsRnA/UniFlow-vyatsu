import db from '#db';

export default async (email, options) => db.User.scope(null).findOne({
  ...options?.sequelizeOptions,
  where: { email },
  include: [{
    model: db.UserRole,
    as: 'userRoles',
    through: { attributes: [] },
  }, {
    model: db.StudyGroup,
    as: 'selectedGroup',
  }],
});
