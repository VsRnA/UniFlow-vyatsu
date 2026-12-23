import db from '#db';

export default async ({ sourceId, identityEligibility }) => db.sequelize.transaction(async (transaction) => {
  for (const { externalPersonId, hasActiveMembership } of identityEligibility) {
    await db.UniversityIdentityClaim.update({ hasActiveMembership }, {
      where: { sourceId, externalPersonId },
      transaction,
    });
  }
  return { acceptedCount: identityEligibility.length };
});
