import { rUniversityEnrollments } from '#repos';

export default async ({ payload }) => rUniversityEnrollments.syncMany(payload);
