import db from '#db';
import { ConflictError, NotFoundError, UnauthorizedError, ValidationError } from '#errors';
import { rAccount, rExternalIdentities, rUserGroupMemberships } from '#repos';

const providers = ['telegram', 'max', 'vk'];

export async function read({ user, identityId }, groupId) {
  if (groupId !== undefined && (!Number.isInteger(groupId) || groupId < 1)) throw new ValidationError('Некорректная группа');
  const userId = user.id;
  const [identities, categories, preferences, profile, membership] = await Promise.all([
    rExternalIdentities.listChannels({ userId }),
    rAccount.listCategories(),
    rAccount.listPreferences({ userId }),
    rAccount.findProfile({ userId }),
    groupId ? rUserGroupMemberships.find({ userId, groupId, status: 'active' }, {
      sequelizeOptions: {
        include: [{ association: 'group', attributes: ['studyYear'], where: { isActive: true } }],
      },
    }) : null,
  ]);
  if (groupId && !membership) throw new NotFoundError('Группа недоступна');
  const channels = providers.map(provider => {
    const rows = identities.filter(row => row.provider === provider);
    return {
      provider,
      connected: rows.length > 0,
      current: rows.some(row => String(row.id) === String(identityId)),
      enabled: rows.length > 0 && rows.every(row => row.notificationsEnabled),
    };
  });
  const selected = new Map(preferences.map(row => [row.code, row.enabled]));
  return {
    channels,
    preferences: categories.map(({ code, title, hint }) => ({
      code, title, hint, enabled: selected.get(code) ?? true,
    })),
    studyYear: membership?.semester ? Math.ceil(membership.semester / 2) : membership?.group.studyYear ?? null,
    semester: membership?.semester ?? null,
    subgroup: membership?.subgroup ?? null,
    avatar: profile.avatar,
  };
}

export async function setPreference({ user }, { code, enabled }) {
  await rAccount.savePreference({ userId: user.id, code, enabled });
  return { code, enabled };
}

export async function disconnect({ user, identityId }, provider) {
  const userId = user.id;
  if (!providers.includes(provider)) throw new ValidationError('Неизвестный мессенджер');
  return db.sequelize.transaction(async transaction => {
    // Serialize competing disconnects from different messenger sessions.
    const options = { sequelizeOptions: { transaction, lock: transaction.LOCK.UPDATE } };
    const identities = await rExternalIdentities.listChannels({ userId }, options);
    const current = identities.find(row => String(row.id) === String(identityId));
    if (!current || current.provider === provider) {
      throw new ConflictError('Откройте UniFlow через другой подключённый мессенджер');
    }
    const count = await rExternalIdentities.detachProvider({ userId, provider }, { sequelizeOptions: { transaction } });
    if (!count) throw new NotFoundError();
    return { disconnected: true };
  });
}

export async function logout(session) {
  if (!session) throw new UnauthorizedError();
  await db.sequelize.transaction(async transaction => {
    const options = { sequelizeOptions: { transaction } };
    await rAccount.removeExpired({ before: new Date() }, options);
    await rAccount.revoke(session, options);
  });
  return { signedOut: true };
}
