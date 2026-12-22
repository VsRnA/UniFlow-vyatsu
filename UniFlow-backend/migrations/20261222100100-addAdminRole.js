const role = {
  key_word: 'admin',
  name: 'Администратор UniFlow',
  is_system: true,
};

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('user_roles', [role]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('user_roles', {
      key_word: role.key_word,
    });
  },
};
