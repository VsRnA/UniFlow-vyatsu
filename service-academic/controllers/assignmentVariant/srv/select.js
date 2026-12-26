import { sequelize } from '#db';
import { ConflictError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAssignments, rAssignmentVariants, rVariantSelections } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const assignment = await rAssignments.get(payload.assignmentId);
  if (!assignment || assignment.state !== 'published') throw new NotFoundError('Задание не найдено');
  const selection = await sequelize.transaction(async (transaction) => {
    const options = { sequelizeOptions: { transaction, lock: transaction.LOCK.UPDATE } };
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
    assignmentId: assignment.id,
    variantId: selection.variant.id,
    label: selection.variant.label,
    userId,
  };
};
