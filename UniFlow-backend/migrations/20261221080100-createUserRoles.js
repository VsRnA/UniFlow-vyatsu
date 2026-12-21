const tableName = 'roles';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.sequelize.query(`
        CREATE TABLE IF NOT EXISTS \`${tableName}\` (
          id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
          key_word VARCHAR(50) NOT NULL UNIQUE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
      `, {
        transaction,
      });
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable(tableName);
  },
};
