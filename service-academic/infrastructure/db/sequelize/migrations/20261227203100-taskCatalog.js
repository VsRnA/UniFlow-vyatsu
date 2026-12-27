import taskCatalog from '../../../../services/taskCatalog.js';

export default {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(transaction =>
      queryInterface.sequelize.query(taskCatalog, { transaction }));
  },
};
