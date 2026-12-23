import db, { Op } from '#db';

export default async ({ sourceId, userIds }) => {
  const identities = await db.ExternalIdentity.findAll({
    where: {
      universitySourceId: sourceId,
      userId: { [Op.in]: userIds },
    },
    attributes: ['userId', 'universityPersonExternalId'],
    order: [['linkedAt', 'ASC']],
  });
  const identitiesByUser = new Map();
  for (const identity of identities) {
    const current = identitiesByUser.get(identity.userId);
    if (!current) {
      identitiesByUser.set(identity.userId, identity.universityPersonExternalId);
    } else if (current !== identity.universityPersonExternalId) {
      identitiesByUser.set(identity.userId, null);
    }
  }
  return [...identitiesByUser.entries()]
    .filter(([, externalPersonId]) => externalPersonId)
    .map(([userId, externalPersonId]) => ({ userId, externalPersonId }));
};
