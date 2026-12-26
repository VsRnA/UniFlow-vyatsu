const { DataTypes: T } = require('sequelize');

module.exports = {
  async up(queryInterface) {
    await queryInterface.addColumn('external_identities', 'notifications_enabled', {
      type: T.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('external_identities', 'notifications_enabled');
  },
};
