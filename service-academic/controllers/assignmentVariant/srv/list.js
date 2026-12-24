import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { NotFoundError } from '#errors';
import { rAssignmentVariants, rAssignments, rVariantSelections } from '#repositories';

export default async ({ assignmentId, context }) => {
  const { userId } = assertServiceUser(context);
  const assignment = await rAssignments.get(assignmentId);
  if (!assignment) throw new NotFoundError('Задание не найдено');
  const selected = await rVariantSelections.find({ assignmentId, userId });
  const variants = await rAssignmentVariants.list(assignmentId);
  return Promise.all(variants.map(async (variant) => ({
    id: variant.id,
    assignmentId: variant.assignmentId,
    label: variant.label,
    capacity: variant.capacity,
    selectedByMe: selected?.variantId === variant.id,
    selectedCount: await rVariantSelections.countByVariant(variant.id),
  })));
};
