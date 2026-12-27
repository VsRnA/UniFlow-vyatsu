import { NotFoundError, ValidationError } from '#errors';
import { rStudyGroups } from '#repos';
import { getGroupRole } from '#services/groupAccess.js';

export default (operation, write) => async ({ params, context, payload, headers }) => {
  if (write && headers['content-type']?.split(';')[0] !== 'application/json') {
    throw new ValidationError('Требуется JSON');
  }
  const group = await rStudyGroups.find({
    id: Number(params.groupId),
    isActive: true,
  });
  if (!group) throw new NotFoundError();
  const userId = context.user.id;
  const role = await getGroupRole({
    groupCode: group.code,
    userId,
  });
  return operation({
    groupId: group.id,
    groupCode: group.code,
    userId,
    role,
  }, payload, params);
};
