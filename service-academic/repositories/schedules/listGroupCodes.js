import db from '#db';

export default async () => db.Schedule.findAll({
  attributes: ['groupCode'],
  group: ['groupCode'],
  order: [['groupCode', 'ASC']],
  raw: true,
});
