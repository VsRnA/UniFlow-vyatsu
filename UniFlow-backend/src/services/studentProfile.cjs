module.exports = async function seedStudentProfile(sequelize, transaction) {
  await sequelize.query(`
    UPDATE users u JOIN external_identities i ON i.user_id = u.id
    SET u.avatar = '/design-system/account/avatar.png'
    WHERE i.provider = 'demo' AND i.application_id = 'local' AND i.external_user_id = 'anna'
      AND u.avatar IS NULL
  `, { transaction });
  // Only enrich the explicitly provisioned demo identity.
  await sequelize.query(`
    UPDATE user_group_memberships m
    JOIN external_identities i ON i.user_id = m.user_id
    JOIN study_groups g ON g.id = m.group_id
    SET m.semester = 3
    WHERE i.provider = 'demo' AND i.application_id = 'local' AND i.external_user_id = 'anna'
      AND g.code IN ('ИТ-21', 'ИВТб-2301-01-ДЕМО', 'ИВТб-2301-01')
      AND m.semester IS NULL AND m.role = 'student' AND m.status = 'active'
  `, { transaction });
};
