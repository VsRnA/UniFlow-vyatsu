import db, { Op } from '#db';

export const findProfile = userId => db.User.findByPk(userId, { attributes: ['avatar'] });
export const listCategories = () => db.NotificationCategory.findAll({ order: [['position', 'ASC']] });
export const listPreferences = userId => db.NotificationPreference.findAll({ where: { userId } });
export const savePreference = values => db.NotificationPreference.upsert(values);

export const isRevoked = digest => db.RevokedSession.findByPk(digest);

export async function revoke(digest, expiresAt) {
  await db.RevokedSession.destroy({ where: { expiresAt: { [Op.lt]: new Date() } } });
  await db.RevokedSession.upsert({ digest, expiresAt });
}
