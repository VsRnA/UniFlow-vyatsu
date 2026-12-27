import db from '#db';
import { assertTeacher, getGroupMembership } from '#services/groupAccess.js';
import notify from '#services/studentNotice.js';
import { rAcademicAssignments, rAcademicSubmissions } from '#repos';

async function notifyReturn(groupId, submission) {
  const { title } = await rAcademicAssignments.get(submission.assignmentId);
  const body = `Работа «${title}» возвращена на доработку. Откройте её в разделе «Задания».`;
  await db.sequelize.transaction(async (transaction) => {
    await notify('reviews', {
      groupId,
      userId: submission.userId,
      body,
    }, {
      sequelizeOptions: {
        transaction,
      },
    });
  });
}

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
  if (submission.state === 'returned') {
    try {
      await notifyReturn(membership.groupId, submission);
    } catch (error) {
      // The academic service already committed the review. Do not retry the decision.
      console.error('Submission return notice failed', {
        submissionId,
        code: error.code,
      });
    }
  }
  return submission;
};
