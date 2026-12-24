import { rExternalIdentities } from '#repos';

export default async ({ payload }) => {
  const identities = await rExternalIdentities.listByPerson({
    sourceId: 'vyatsu', externalIds: payload.externalIds,
  });
  return {
    items: identities.map((identity) => ({
      userId: identity.userId, externalPersonId: identity.universityPersonExternalId,
    })),
  };
};
