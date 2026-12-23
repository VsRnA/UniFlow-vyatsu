import db from '#db';
import { synchronizeUserGroupMemberships } from './syncMany.js';

export default async ({ sourceId, externalPersonId, userId }, options) => {
  const transaction = options?.sequelizeOptions?.transaction;
  const enrollments = await db.UniversityEnrollment.findAll({
    where: { sourceId, externalPersonId },
    transaction,
    lock: transaction?.LOCK.UPDATE,
  });
  const activeEnrollments = [];
  for (const enrollment of enrollments) {
    await enrollment.update({ userId }, { transaction });
    if (enrollment.status === 'active') activeEnrollments.push({ userId, groupId: enrollment.groupId });
  }
  await synchronizeUserGroupMemberships(activeEnrollments, transaction);
};
