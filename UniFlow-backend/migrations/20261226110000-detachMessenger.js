const { DataTypes: T } = require('sequelize');

module.exports = {
  async up(queryInterface) {
    await queryInterface.changeColumn('external_identities', 'external_user_id', {
      type: T.STRING(128),
      allowNull: true,
    });
  },
  async down(queryInterface) {
    const [detached] = await queryInterface.sequelize.query(
      'SELECT id FROM external_identities WHERE external_user_id IS NULL LIMIT 1',
    );
    if (detached.length) throw new Error('Восстановите отключённые привязки перед откатом миграции');
    await queryInterface.changeColumn('external_identities', 'external_user_id', {
      type: T.STRING(128),
      allowNull: false,
    });
  },
};
