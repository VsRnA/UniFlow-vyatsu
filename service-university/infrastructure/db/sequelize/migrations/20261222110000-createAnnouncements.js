/** @type {Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('announcements', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      title: { type: Sequelize.STRING(255), allowNull: false },
      body: { type: Sequelize.TEXT, allowNull: false },
      source_url: { type: Sequelize.STRING(2048), allowNull: true },
      is_published: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      published_at: { type: Sequelize.DATE, allowNull: false },
      created_by_user_id: { type: Sequelize.INTEGER, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('announcements', ['is_published', 'published_at'], {
      name: 'announcements_published_at_idx',
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('announcements');
  },
};
