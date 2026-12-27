import db from '#db';
import { ConflictError } from '#errors';

export default async ({ sourceId, sourceVersion, memberships, identityEligibility = [] }) => db.sequelize.transaction(async (transaction) => {
  const affectedMemberships = [];
  for (const membership of memberships) {
    const groupMapping = await db.UniversityGroupMapping.findOne({
      where: { sourceId, externalGroupId: membership.groupExternalId },
      transaction,
      lock: transaction.LOCK.SHARE,
    });
    if (!groupMapping) {
      throw new ConflictError(`Сначала импортируйте группу ${membership.groupExternalId}`);
    }
    const identity = await db.ExternalIdentity.findOne({
      where: {
        universitySourceId: sourceId,
        universityPersonExternalId: membership.personExternalId,
      },
      transaction,
      lock: transaction.LOCK.SHARE,
    });
    const values = {
      sourceId,
      externalMembershipId: membership.externalId,
      externalPersonId: membership.personExternalId,
      externalGroupId: membership.groupExternalId,
      userId: identity?.userId || null,
      groupId: groupMapping.groupId,
      role: normalizeRole(membership.role),
      status: membership.status,
      ...(membership.semester !== undefined && { semester: membership.semester }),
      ...(membership.subgroup !== undefined && { subgroup: membership.subgroup }),
      validFrom: membership.validFrom || null,
      validTo: membership.validTo || null,
      sourceVersion,
    };
    const current = await db.UniversityEnrollment.findOne({
      where: { sourceId, externalMembershipId: membership.externalId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (current?.userId) affectedMemberships.push({ userId: current.userId, groupId: current.groupId });
    const saved = current
      ? await current.update(values, { transaction })
      : await db.UniversityEnrollment.create(values, { transaction });
    if (saved.userId) affectedMemberships.push({ userId: saved.userId, groupId: saved.groupId });
  }

  await synchronizeUserGroupMemberships(affectedMemberships, transaction);
  for (const { externalPersonId, hasActiveMembership } of identityEligibility) {
    await db.UniversityIdentityClaim.update({ hasActiveMembership }, {
      where: { sourceId, externalPersonId },
      transaction,
    });
  }
  return { acceptedCount: memberships.length };
});

export async function synchronizeUserGroupMemberships(memberships, transaction) {
  const uniquePairs = new Map(memberships.map(({ userId, groupId }) => [`${userId}:${groupId}`, { userId, groupId }]));
  const today = new Date().toISOString().slice(0, 10);
  for (const { userId, groupId } of uniquePairs.values()) {
    const group = await db.StudyGroup.findByPk(groupId, { transaction, lock: transaction.LOCK.SHARE });
    const enrollments = await db.UniversityEnrollment.findAll({
      where: { userId, groupId, status: 'active' },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    const activeEnrollment = group?.isActive ? enrollments.find(({ validFrom, validTo }) => (
      (!validFrom || validFrom <= today) && (!validTo || validTo >= today)
    )) : null;
    const current = await db.UserGroupMembership.findOne({
      where: { userId, groupId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (current?.assignedByUserId) continue;
    if (!activeEnrollment) {
      if (current) await current.update({ status: 'removed' }, { transaction });
      continue;
    }

    const values = { role: activeEnrollment.role, status: 'active', assignedByUserId: null };
    if (activeEnrollment.semester != null) values.semester = activeEnrollment.semester;
    if (activeEnrollment.subgroup != null) values.subgroup = activeEnrollment.subgroup;
    if (current) await current.update(values, { transaction });
    else await db.UserGroupMembership.create({ userId, groupId, ...values }, { transaction });
  }
}

function normalizeRole(role) {
  return role === 'curator' ? 'leader' : role;
}
