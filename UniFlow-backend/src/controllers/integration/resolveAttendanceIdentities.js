import { rExternalIdentities } from '#repos';

export default async ({ payload }) => ({
  items: await rExternalIdentities.resolveForUsers(payload),
});
