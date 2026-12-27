import { afterChange, groupNotice } from '#services/groupNotices.js';
import { assertTeacher, getGroupMembership } from '#services/groupAccess.js';
import { rAcademicAssignments, rAcademicSubmissions } from '#repos';

const decisions = {
  accepted: 'принята',
  rejected: 'отклонена',
  returned: 'возвращена на доработку',
};

export default async ({ params, payload, context }) => {
  const submissionId = Number(params.submissionId);
  const { groupCode } = await rAcademicSubmissions.getFile({
    submissionId,
  });
  const membership = await getGroupMembership({
    groupCode,
    userId: context.user.id,
  });
  assertTeacher(membership.role);
  const submission = await rAcademicSubmissions.review({
    submissionId,
    state: payload.state,
    feedback: payload.feedback,
    revisionDueAt: payload.revisionDueAt,
  });
  await afterChange('review', async () => {
    const { title } = await rAcademicAssignments.get(submission.assignmentId);
    await groupNotice({
      groupId: membership.groupId,
      category: 'reviews',
      recipientIds: [submission.userId],
      body: `Работа «${title}» ${decisions[submission.state]}. Откройте её в разделе «Задания».`,
    });
  });
  return submission;
};
