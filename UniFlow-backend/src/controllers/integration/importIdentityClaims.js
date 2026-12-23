import db from '#db';

export default async ({ payload }) => {
  const updatedAt = new Date();
  return db.sequelize.transaction(async (transaction) => {
    for (const claim of payload.claims) {
      const current = await db.UniversityIdentityClaim.findOne({
        where: {
          sourceId: payload.sourceId,
          externalPersonId: claim.externalPersonId,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      const values = {
        email: claim.email.trim().toLowerCase(),
        firstName: claim.firstName.trim(),
        lastName: claim.lastName.trim(),
        middleName: claim.middleName?.trim() || null,
        status: claim.status,
        hasActiveMembership: claim.hasActiveMembership,
        sourceVersion: payload.sourceVersion,
        updatedAt,
      };
      const replacesVerifier = Object.hasOwn(claim, 'verifier') || claim.status !== 'active';

      if (!current) {
        await db.UniversityIdentityClaim.create({
          sourceId: payload.sourceId,
          externalPersonId: claim.externalPersonId,
          failedAttempts: 0,
          usedAt: null,
          verifier: claim.verifier ?? null,
          expiresAt: claim.expiresAt ?? null,
          ...values,
        }, { transaction });
        await updateLinkedUserProfile({
          sourceId: payload.sourceId,
          externalPersonId: claim.externalPersonId,
          values,
          transaction,
        });
        continue;
      }

      const isNewCode = replacesVerifier && current.verifier !== (claim.verifier ?? null);
      await current.update({
        ...values,
        ...(replacesVerifier ? {
          verifier: claim.verifier ?? null,
          expiresAt: claim.expiresAt ?? null,
        } : {}),
        ...(isNewCode ? { usedAt: null, failedAttempts: 0 } : {}),
      }, { transaction });
      await updateLinkedUserProfile({
        sourceId: payload.sourceId,
        externalPersonId: claim.externalPersonId,
        values,
        transaction,
      });
    }
    return { acceptedCount: payload.claims.length };
  });
};

async function updateLinkedUserProfile({ sourceId, externalPersonId, values, transaction }) {
  const identity = await db.ExternalIdentity.findOne({
    where: {
      universitySourceId: sourceId,
      universityPersonExternalId: externalPersonId,
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
  if (!identity) return;

  await db.User.update({
    email: values.email,
    firstName: values.firstName,
    lastName: values.lastName,
    middleName: values.middleName,
  }, {
    where: { id: identity.userId },
    transaction,
  });
}
