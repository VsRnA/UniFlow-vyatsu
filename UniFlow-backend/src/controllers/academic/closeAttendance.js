import { rAcademicAttendance } from '#repos';

export default async ({ params }) => rAcademicAttendance.close({ sessionId: Number(params.sessionId) });
