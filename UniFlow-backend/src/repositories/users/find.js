import db from '#db';

export default async (id, options) => db.User.findByPk(id, {
  ...options?.sequelizeOptions,
  include: [{
    model: db.UserRole,
    as: 'userRoles',
    through: {
      attributes: [],
    },
  }, {
    model: db.StudyGroup,
    as: 'selectedGroup',
  }],
});
