import { rAcademicSubmissions } from '#repos';

export default async ({ params, payload }) => rAcademicSubmissions.review({
  submissionId: Number(params.submissionId),
  state: payload.state,
});
