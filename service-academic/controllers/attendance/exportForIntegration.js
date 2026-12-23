import assertIntegrationClient from '#infrastructure/integrationClient.js';
import { rAttendanceRecords } from '#repositories';

export default async ({ payload, context }) => {
  assertIntegrationClient(context, 'academic:attendance:export');
  const result = await rAttendanceRecords.listForIntegration(payload);
  return {
    ...result,
    page: payload.page,
    limit: payload.limit,
  };
};
