import db from '#db';
import { ConflictError } from '#errors';
import { synchronizeUserGroupMemberships } from '../universityEnrollments/syncMany.js';

export default async ({ sourceId, sourceVersion, groups }) => db.sequelize.transaction(async (transaction) => {
  const affectedMemberships = [];
  for (const importedGroup of groups) {
    const mapping = await db.UniversityGroupMapping.findOne({
      where: { sourceId, externalGroupId: importedGroup.externalId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    let group = mapping
      ? await db.StudyGroup.findByPk(mapping.groupId, { transaction, lock: transaction.LOCK.UPDATE })
      : await db.StudyGroup.findOne({
        where: { code: importedGroup.code },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
    if (mapping && !group) throw new ConflictError('Сопоставленная учебная группа отсутствует');

    if (!group) {
      group = await db.StudyGroup.create({
        code: importedGroup.code,
        name: importedGroup.name,
        ...(importedGroup.studyYear !== undefined && { studyYear: importedGroup.studyYear }),
        isActive: importedGroup.status === 'active',
      }, { transaction });
    } else {
      await group.update({
        code: importedGroup.code,
        name: importedGroup.name,
        ...(importedGroup.studyYear !== undefined && { studyYear: importedGroup.studyYear }),
        isActive: importedGroup.status === 'active',
      }, { transaction });
    }

    if (!mapping) {
      await db.UniversityGroupMapping.create({
        sourceId,
        externalGroupId: importedGroup.externalId,
        groupId: group.id,
        status: importedGroup.status,
        sourceVersion,
      }, { transaction });
    } else {
      await mapping.update({ status: importedGroup.status, sourceVersion }, { transaction });
    }
    const enrollments = await db.UniversityEnrollment.findAll({
      where: { groupId: group.id },
      attributes: ['userId', 'groupId'],
      transaction,
    });
    affectedMemberships.push(...enrollments.filter(({ userId }) => userId));
  }
  await synchronizeUserGroupMemberships(affectedMemberships, transaction);
  return { acceptedCount: groups.length };
});
