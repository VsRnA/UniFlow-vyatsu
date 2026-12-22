import db from '#db';

export default async (entryKey, options) => db.ScheduleRoomOverride.destroy({
  ...options?.sequelizeOptions,
  where: { entryKey },
});
