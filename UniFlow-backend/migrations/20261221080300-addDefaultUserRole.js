const tableName = 'roles';
const userRole = 'user';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.sequelize.query(`
        INSERT IGNORE INTO roles (key_word) VALUES (:userRole)
      `, {
        replacements: {
          userRole,
        },
        transaction,
      });
    });
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete(tableName, {
      key_word: userRole,
    });
  },
};
