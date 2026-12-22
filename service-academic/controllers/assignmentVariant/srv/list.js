import { NotFoundError } from '#errors';
import { rAssignmentVariants, rAssignments, rVariantSelections } from '#repositories';

export default async ({ assignmentId }) => {
  const assignment = await rAssignments.get(assignmentId);
  if (!assignment) throw new NotFoundError('Задание не найдено');
  const variants = await rAssignmentVariants.list(assignmentId);
  return Promise.all(variants.map(async (variant) => ({
    id: variant.id,
    assignmentId: variant.assignmentId,
    label: variant.label,
    capacity: variant.capacity,
    selectedCount: await rVariantSelections.countByVariant(variant.id),
  })));
};
