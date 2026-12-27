import { assertTeacher, getGroupRole } from '#services/groupAccess.js';
import { rAcademicSubmissions } from '#repos';

export default async ({ params, payload, context }) => {
  const submissionId = Number(params.submissionId);
  const { groupCode } = await rAcademicSubmissions.getFile({ submissionId });
  assertTeacher(await getGroupRole({ groupCode, userId: context.user.id }));
  return rAcademicSubmissions.review({ submissionId, state: payload.state, feedback: payload.feedback, revisionDueAt: payload.revisionDueAt });
};
