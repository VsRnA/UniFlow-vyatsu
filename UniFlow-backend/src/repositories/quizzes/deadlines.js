import db, { Op } from '#db';

export default (now, until) => db.Quiz.findAll({
  attributes: ['id', 'groupId', 'title', 'dueAt'],
  where: {
    training: false,
    dueAt: {
      [Op.gt]: now,
      [Op.lte]: until,
    },
    [Op.or]: [{
      opensAt: null,
    }, {
      opensAt: {
        [Op.lte]: now,
      },
    }],
  },
});
