import db, { sequelize } from '#db';
import { ConflictError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAssignments, rSubmissions, rAssignmentVariants, rVariantSelections } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);

  const selection = await sequelize.transaction(async (transaction) => {
    const options = { sequelizeOptions: { transaction, lock: transaction.LOCK.UPDATE } };
    const assignment = await rAssignments.get(payload.assignmentId, {
      sequelizeOptions: { transaction, lock: { level: transaction.LOCK.UPDATE, of: db.Assignment } },
    });
    if (!assignment || assignment.state !== 'published') throw new NotFoundError('Задание не найдено');
    if (new Date() >= assignment.dueAt) throw new ConflictError('Срок сдачи задания истёк');
    const attempts = await rSubmissions.list({ assignmentId: assignment.id, userId }, options);
    if (attempts.length) throw new ConflictError('После сдачи нельзя сменить вариант');
    const variant = await rAssignmentVariants.get(payload.variantId, options);
    if (!variant || variant.assignmentId !== assignment.id) {
      throw new NotFoundError('Вариант задания не найден');
    }

    const existing = await rVariantSelections.find({ assignmentId: assignment.id, userId }, options);
    if (existing?.variantId === variant.id) return { variant, existing };
    // The variant row serializes reservations. PostgreSQL rejects FOR UPDATE on COUNT.
    const selectedCount = await rVariantSelections.countByVariant(variant.id, { sequelizeOptions: { transaction } });
    if (selectedCount >= variant.capacity) throw new ConflictError('Вариант больше недоступен');

    if (existing) {
      await rVariantSelections.update({
        id: existing.id,
        variantId: variant.id,
        assignedByUserId: userId,
      }, options);
      return { variant, existing: { ...existing.toJSON(), variantId: variant.id } };
    }

    const created = await rVariantSelections.create({
      assignmentId: assignment.id,
      variantId: variant.id,
      userId,
      assignedByUserId: userId,
    }, options);
    return { variant, existing: created };
  });

  return {
    assignmentId: payload.assignmentId,
    variantId: selection.variant.id,
    label: selection.variant.label,
    userId,
  };
};
