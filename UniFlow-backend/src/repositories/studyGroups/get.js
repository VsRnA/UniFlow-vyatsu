import { NotFoundError } from '#errors';
import findStudyGroup from './find.js';

export default async (id, options) => {
  const group = await findStudyGroup({ id }, options);
  if (!group) {
    throw new NotFoundError('Учебная группа не найдена', {
      data: { id },
    });
  }
  return group;
};
