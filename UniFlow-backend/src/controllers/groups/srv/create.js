import { rStudyGroups } from '#repos';
import { assertAdministrator } from '../lib/authorization.js';

export default async ({ code, name, actor }) => {
  assertAdministrator(actor);
  const group = await rStudyGroups.create({ code, name });
  return {
    id: group.id,
    code: group.code,
    name: group.name,
    isActive: group.isActive,
  };
};
