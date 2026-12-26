const { DataTypes: T } = require('sequelize');

module.exports = {
  async up(queryInterface) {
    await queryInterface.createTable('final_results', {
      id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      group_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'study_groups',
          key: 'id',
        },
      },
      user_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      teacher_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      course_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
      },
      subject: {
        type: T.STRING(255),
        allowNull: false,
      },
      term: {
        type: T.STRING(16),
        allowNull: false,
      },
      mark: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
      },
      created_at: {
        type: T.DATE,
        allowNull: false,
      },
      updated_at: {
        type: T.DATE,
        allowNull: false,
      },
    });
    await queryInterface.addIndex('final_results', ['group_id', 'user_id', 'course_id', 'term'], {
      unique: true,
    });
    await queryInterface.createTable('quizzes', {
      id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      group_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'study_groups',
          key: 'id',
        },
      },
      teacher_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      title: {
        type: T.STRING(255),
        allowNull: false,
      },
      minutes: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
      },
      questions: {
        type: T.JSON,
        allowNull: false,
      },
      created_at: {
        type: T.DATE,
        allowNull: false,
      },
      updated_at: {
        type: T.DATE,
        allowNull: false,
      },
    });
    await queryInterface.createTable('quiz_attempts', {
      id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      quiz_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'quizzes',
          key: 'id',
        },
      },
      user_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      deadline: {
        type: T.DATE,
        allowNull: false,
      },
      answers: {
        type: T.JSON,
        allowNull: true,
      },
      score: {
        type: T.INTEGER.UNSIGNED,
        allowNull: true,
      },
      created_at: {
        type: T.DATE,
        allowNull: false,
      },
      updated_at: {
        type: T.DATE,
        allowNull: false,
      },
    });
    await queryInterface.addIndex('quiz_attempts', ['quiz_id', 'user_id'], {
      unique: true,
    });
    await queryInterface.createTable('student_threads', {
      id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      group_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'study_groups',
          key: 'id',
        },
      },
      user_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      teacher_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      assignment_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: true,
      },
      grade_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: true,
      },
      title: {
        type: T.STRING(255),
        allowNull: false,
      },
      status: {
        type: T.ENUM('open', 'closed', 'accepted', 'rejected'),
        allowNull: false,
      },
      created_at: {
        type: T.DATE,
        allowNull: false,
      },
      updated_at: {
        type: T.DATE,
        allowNull: false,
      },
    });
    await queryInterface.addIndex('student_threads', ['grade_id'], {
      unique: true,
    });
    await queryInterface.createTable('thread_messages', {
      id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      thread_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'student_threads',
          key: 'id',
        },
      },
      user_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      body: {
        type: T.TEXT,
        allowNull: false,
      },
      created_at: {
        type: T.DATE,
        allowNull: false,
      },
      updated_at: {
        type: T.DATE,
        allowNull: false,
      },
    });
    await queryInterface.createTable('student_notices', {
      id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      group_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'study_groups',
          key: 'id',
        },
      },
      user_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      body: {
        type: T.TEXT,
        allowNull: false,
      },
      read_at: {
        type: T.DATE,
        allowNull: true,
      },
      created_at: {
        type: T.DATE,
        allowNull: false,
      },
      updated_at: {
        type: T.DATE,
        allowNull: false,
      },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('student_notices');
    await queryInterface.dropTable('thread_messages');
    await queryInterface.dropTable('student_threads');
    await queryInterface.dropTable('quiz_attempts');
    await queryInterface.dropTable('quizzes');
    await queryInterface.dropTable('final_results');
  },
};
