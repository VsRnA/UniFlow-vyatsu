import db, { Op } from '#db';

export default async ({ userIds, category }) => {
  const muted = await db.NotificationPreference.findAll({
    attributes: ['userId'],
    where: { userId: { [Op.in]: userIds }, code: { [Op.in]: ['external', category] }, enabled: false },
  });
  const excluded = new Set(muted.map(row => row.userId));
  const recipients = userIds.filter(id => !excluded.has(id));
  if (!recipients.length) return [];
  return db.ExternalIdentity.findAll({
    attributes: ['provider', 'applicationId', 'externalUserId'],
    where: {
      userId: { [Op.in]: recipients },
      provider: { [Op.in]: ['telegram', 'max', 'vk'] },
      externalUserId: { [Op.ne]: null },
      notificationsEnabled: true,
    },
  });
};
