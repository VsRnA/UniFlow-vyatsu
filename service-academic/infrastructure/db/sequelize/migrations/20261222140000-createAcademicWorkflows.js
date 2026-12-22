/** @type {Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('assignment_variants', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      assignment_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'assignments', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      label: { type: Sequelize.STRING(255), allowNull: false },
      capacity: { type: Sequelize.INTEGER, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addConstraint('assignment_variants', {
      fields: ['capacity'],
      type: 'check',
      where: { capacity: { [Sequelize.Op.gt]: 0 } },
      name: 'assignment_variants_capacity_positive_chk',
    });

    await queryInterface.createTable('variant_selections', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      assignment_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'assignments', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      variant_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'assignment_variants', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      user_id: { type: Sequelize.INTEGER, allowNull: false },
      assigned_by_user_id: { type: Sequelize.INTEGER, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addConstraint('variant_selections', {
      fields: ['assignment_id', 'user_id'],
      type: 'unique',
      name: 'variant_selections_assignment_user_uq',
    });

    await queryInterface.createTable('submissions', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      assignment_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'assignments', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      user_id: { type: Sequelize.INTEGER, allowNull: false },
      attempt_number: { type: Sequelize.INTEGER, allowNull: false },
      object_key: { type: Sequelize.STRING(512), allowNull: false, unique: true },
      file_name: { type: Sequelize.STRING(255), allowNull: false },
      content_type: { type: Sequelize.STRING(128), allowNull: false },
      file_size: { type: Sequelize.BIGINT, allowNull: true },
      state: {
        type: Sequelize.ENUM('pending', 'submitted', 'returned', 'accepted', 'rejected', 'expired'),
        allowNull: false,
        defaultValue: 'pending',
      },
      expires_at: { type: Sequelize.DATE, allowNull: true },
      submitted_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('submissions', ['assignment_id', 'user_id', 'attempt_number'], {
      name: 'submissions_assignment_user_idx',
    });
    await queryInterface.addConstraint('submissions', {
      fields: ['assignment_id', 'user_id', 'attempt_number'],
      type: 'unique',
      name: 'submissions_attempt_unique',
    });

    await queryInterface.createTable('grade_records', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      assignment_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'assignments', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      user_id: { type: Sequelize.INTEGER, allowNull: false },
      result_type: { type: Sequelize.ENUM('score', 'pass_fail'), allowNull: false },
      score: { type: Sequelize.DECIMAL(6, 2), allowNull: true },
      outcome: { type: Sequelize.ENUM('passed', 'failed'), allowNull: true },
      comment: { type: Sequelize.TEXT, allowNull: true },
      graded_by_user_id: { type: Sequelize.INTEGER, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('grade_records', ['assignment_id', 'user_id', 'created_at'], {
      name: 'grade_records_assignment_user_idx',
    });
    await queryInterface.addConstraint('grade_records', {
      fields: ['score'],
      type: 'check',
      where: { score: { [Sequelize.Op.gte]: 0 } },
      name: 'grade_records_score_nonnegative_chk',
    });

    await queryInterface.createTable('attendance_sessions', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      schedule_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'schedules', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      token_hash: { type: Sequelize.STRING(64), allowNull: false },
      opened_by_user_id: { type: Sequelize.INTEGER, allowNull: false },
      opens_at: { type: Sequelize.DATE, allowNull: false },
      closes_at: { type: Sequelize.DATE, allowNull: false },
      state: { type: Sequelize.ENUM('open', 'closed'), allowNull: false, defaultValue: 'open' },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('attendance_sessions', ['schedule_id', 'state'], {
      name: 'attendance_sessions_schedule_state_idx',
    });

    await queryInterface.createTable('attendance_records', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      session_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'attendance_sessions', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      user_id: { type: Sequelize.INTEGER, allowNull: false },
      state: { type: Sequelize.ENUM('claimed', 'present', 'absent'), allowNull: false },
      changed_by_user_id: { type: Sequelize.INTEGER, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addConstraint('attendance_records', {
      fields: ['session_id', 'user_id'],
      type: 'unique',
      name: 'attendance_records_session_user_uq',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('attendance_records');
    await queryInterface.dropTable('attendance_sessions');
    await queryInterface.dropTable('grade_records');
    await queryInterface.dropTable('submissions');
    await queryInterface.dropTable('variant_selections');
    await queryInterface.dropTable('assignment_variants');
  },
};
