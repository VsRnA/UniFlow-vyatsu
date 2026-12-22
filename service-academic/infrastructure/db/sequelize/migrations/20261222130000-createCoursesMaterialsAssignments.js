/** @type {Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('course_offerings', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      group_code: { type: Sequelize.STRING(64), allowNull: false },
      name: { type: Sequelize.STRING(255), allowNull: false },
      term_code: { type: Sequelize.STRING(32), allowNull: true },
      teacher_user_id: { type: Sequelize.INTEGER, allowNull: false },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('course_offerings', ['group_code', 'is_active'], {
      name: 'course_offerings_group_idx',
    });

    await queryInterface.createTable('course_materials', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      course_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'course_offerings', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      title: { type: Sequelize.STRING(255), allowNull: false },
      material_type: {
        type: Sequelize.ENUM('lecture', 'lab', 'assessment', 'other'),
        allowNull: false,
      },
      description: { type: Sequelize.TEXT, allowNull: true },
      source_url: { type: Sequelize.STRING(2048), allowNull: true },
      created_by_user_id: { type: Sequelize.INTEGER, allowNull: false },
      is_published: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      published_at: { type: Sequelize.DATE, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('course_materials', ['course_id', 'is_published', 'published_at'], {
      name: 'course_materials_course_publish_idx',
    });

    await queryInterface.createTable('assignments', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      course_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'course_offerings', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      title: { type: Sequelize.STRING(255), allowNull: false },
      instructions: { type: Sequelize.TEXT, allowNull: false },
      assignment_type: {
        type: Sequelize.ENUM('lab', 'test', 'other'),
        allowNull: false,
      },
      due_at: { type: Sequelize.DATE, allowNull: false },
      state: {
        type: Sequelize.ENUM('draft', 'published', 'closed'),
        allowNull: false,
        defaultValue: 'draft',
      },
      allow_resubmission: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      created_by_user_id: { type: Sequelize.INTEGER, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('assignments', ['course_id', 'state', 'due_at'], {
      name: 'assignments_course_due_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('assignments');
    await queryInterface.dropTable('course_materials');
    await queryInterface.dropTable('course_offerings');
  },
};
