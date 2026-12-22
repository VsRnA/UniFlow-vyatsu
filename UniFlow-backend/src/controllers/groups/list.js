import { rStudyGroups } from '#repos';

export default async ({ query }) => {
  const groups = await rStudyGroups.list({
    search: query.search,
    isActive: true,
  });

  return groups.map(({ id, code, name }) => ({
    id,
    code,
    name,
  }));
};
