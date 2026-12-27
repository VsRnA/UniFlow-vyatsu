import db, { Op } from '#db';

function activeSession({ userId, identityId }) {
  return {
    id: identityId,
    userId,
    externalUserId: {
      [Op.ne]: null,
    },
  };
}

export async function isLinked(session) {
  const identity = await db.ExternalIdentity.findOne({
    attributes: ['id'],
    where: activeSession(session),
  });
  return Boolean(identity);
}

export async function detach(session) {
  // Keep the university person mapping even when the last messenger is disconnected.
  const [count] = await db.ExternalIdentity.update({
    externalUserId: null,
    notificationsEnabled: false,
  }, {
    where: activeSession(session),
  });
  return count === 1;
}

export async function detachProvider({ userId, provider }, options) {
  const [count] = await db.ExternalIdentity.update({
    externalUserId: null,
    notificationsEnabled: false,
  }, {
    ...options?.sequelizeOptions,
    where: { userId, provider, externalUserId: { [Op.ne]: null } },
  });
  return count;
}
