/** @type {Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('university_people', {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false },
      source_id: { type: Sequelize.STRING(64), allowNull: false },
      external_person_id: { type: Sequelize.STRING(128), allowNull: false },
      email: { type: Sequelize.STRING(254), allowNull: false },
      first_name: { type: Sequelize.STRING(100), allowNull: false },
      last_name: { type: Sequelize.STRING(100), allowNull: false },
      middle_name: { type: Sequelize.STRING(100), allowNull: true },
      person_type: {
        type: Sequelize.ENUM('student', 'employee'),
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive'),
        allowNull: false,
      },
      source_version: { type: Sequelize.STRING(128), allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('university_people', ['source_id', 'external_person_id'], {
      name: 'university_people_source_external_idx',
      unique: true,
    });
    await queryInterface.addIndex('university_people', ['source_id', 'email'], {
      name: 'university_people_source_email_idx',
      unique: true,
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('university_people');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_university_people_person_type";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_university_people_status";');
  },
};
