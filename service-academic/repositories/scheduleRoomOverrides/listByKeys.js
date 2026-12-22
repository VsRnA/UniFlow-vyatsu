import db, { Op } from '#db';

export default async (entryKeys, options) => {
  if (entryKeys.length === 0) return [];
  return db.ScheduleRoomOverride.findAll({
    ...options?.sequelizeOptions,
    where: { entryKey: { [Op.in]: entryKeys } },
  });
};
