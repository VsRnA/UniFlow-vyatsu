import { rAcademicAttendance } from '#repos';

export default async ({ params }) => rAcademicAttendance.list({ sessionId: Number(params.sessionId) });
