export default {
  async up(queryInterface, Sequelize) {
    // NULL keeps existing publications available to the entire group.
    await queryInterface.addColumn('course_materials', 'recipient_ids', {
      type: Sequelize.ARRAY(Sequelize.INTEGER),
      allowNull: true,
    });
  },
  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      // Removing the audience must not expose private publications to the whole group.
      await queryInterface.sequelize.query(
        'UPDATE course_materials SET is_published = false WHERE recipient_ids IS NOT NULL',
        { transaction },
      );
      await queryInterface.removeColumn('course_materials', 'recipient_ids', { transaction });
    });
  },
};
