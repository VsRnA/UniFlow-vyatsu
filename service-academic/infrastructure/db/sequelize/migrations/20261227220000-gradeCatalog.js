import gradeCatalog from '../../../../services/gradeCatalog.js';

export default {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(transaction =>
      queryInterface.sequelize.query(gradeCatalog, { transaction }));
  },
};
