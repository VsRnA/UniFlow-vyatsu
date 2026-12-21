const tableName = 'user_roles';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.sequelize.query(`
        CREATE TABLE IF NOT EXISTS \`${tableName}\` (
          user_id INT UNSIGNED NOT NULL,
          role_id INT UNSIGNED NOT NULL,
          PRIMARY KEY (user_id, role_id),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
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
