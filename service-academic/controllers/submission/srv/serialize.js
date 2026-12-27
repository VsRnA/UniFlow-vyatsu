export default function serialize(submission) {
  const { id, assignmentId, userId, attemptNumber, fileName, contentType, state, submittedAt,
    comment, feedback, reviewedAt, revisionDueAt } = submission;
  return {
    id, assignmentId, userId, attemptNumber, fileName, contentType, state, submittedAt,
    comment, feedback, reviewedAt, revisionDueAt,
    fileSize: Number(submission.fileSize),
    attachments: (submission.attachments || []).map((file) => ({
      fileName: file.fileName, contentType: file.contentType, fileSize: file.fileSize,
    })),
  };
}
