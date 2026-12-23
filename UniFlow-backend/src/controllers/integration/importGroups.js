import { rUniversityGroups } from '#repos';

export default async ({ payload }) => rUniversityGroups.syncMany(payload);
