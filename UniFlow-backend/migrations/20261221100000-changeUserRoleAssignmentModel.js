const { DataTypes } = require('sequelize');

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      await queryInterface.renameTable('user_roles', 'user_role_assignments', {
        transaction,
      });
      await queryInterface.renameColumn(
        'user_role_assignments',
        'role_id',
        'user_role_id',
        {
          transaction,
        },
      );
      await queryInterface.renameTable('roles', 'user_roles', {
        transaction,
      });

      await queryInterface.addColumn('user_roles', 'name', {
        type: DataTypes.STRING(100),
        allowNull: true,
      }, {
        transaction,
      });
      await queryInterface.addColumn('user_roles', 'is_system', {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      }, {
        transaction,
      });
      await queryInterface.sequelize.query(
        'UPDATE user_roles SET name = key_word WHERE name IS NULL',
        {
          transaction,
        },
      );
      await queryInterface.changeColumn('user_roles', 'name', {
        type: DataTypes.STRING(100),
        allowNull: false,
      }, {
        transaction,
      });
      await queryInterface.changeColumn('user_roles', 'is_system', {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      }, {
        transaction,
      });

      await queryInterface.addColumn('users', 'role_id', {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      }, {
        transaction,
      });

      const [userRoles] = await queryInterface.sequelize.query(
        "SELECT id FROM user_roles WHERE key_word = 'user' LIMIT 1",
        {
          transaction,
        },
      );
      if (!userRoles.length) throw new Error('Required user role is missing');
      const defaultUserRoleId = userRoles[0].id;

      await queryInterface.sequelize.query(`
        UPDATE users AS user
        LEFT JOIN (
          SELECT user_id, MIN(user_role_id) AS user_role_id
          FROM user_role_assignments
          GROUP BY user_id
        ) AS assignment ON assignment.user_id = user.id
        SET user.role_id = COALESCE(assignment.user_role_id, :defaultUserRoleId)
      `, {
        replacements: {
          defaultUserRoleId,
        },
        transaction,
      });

      await queryInterface.sequelize.query(`
        INSERT IGNORE INTO user_role_assignments (user_id, user_role_id)
        SELECT user.id, user.role_id
        FROM users AS user
        LEFT JOIN user_role_assignments AS assignment
          ON assignment.user_id = user.id
        WHERE assignment.user_id IS NULL
      `, {
        transaction,
      });

      await queryInterface.changeColumn('users', 'role_id', {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
      }, {
        transaction,
      });
      await queryInterface.addConstraint('users', {
        fields: ['role_id'],
        type: 'foreign key',
        name: 'fk_users_role_id_user_roles',
        references: {
          table: 'user_roles',
          field: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
        transaction,
      });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      await queryInterface.removeConstraint('users', 'fk_users_role_id_user_roles', {
        transaction,
      });
      await queryInterface.removeColumn('users', 'role_id', {
        transaction,
      });
      await queryInterface.removeColumn('user_roles', 'is_system', {
        transaction,
      });
      await queryInterface.removeColumn('user_roles', 'name', {
        transaction,
      });
      await queryInterface.renameTable('user_roles', 'roles', {
        transaction,
      });
      await queryInterface.renameColumn(
        'user_role_assignments',
        'user_role_id',
        'role_id',
        {
          transaction,
        },
      );
      await queryInterface.renameTable('user_role_assignments', 'user_roles', {
        transaction,
      });
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },
};
