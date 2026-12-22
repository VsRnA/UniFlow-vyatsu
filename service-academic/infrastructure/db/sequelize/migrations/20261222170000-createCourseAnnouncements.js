/** @type {Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('course_announcements', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      course_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'course_offerings', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      title: { type: Sequelize.STRING(255), allowNull: false },
      body: { type: Sequelize.TEXT, allowNull: false },
      created_by_user_id: { type: Sequelize.INTEGER, allowNull: false },
      published_at: { type: Sequelize.DATE, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('course_announcements', ['course_id', 'published_at'], {
      name: 'course_announcements_course_date_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('course_announcements');
  },
};
