export type ScheduleItem = {
  id: number;
  groupCode: string;
  date: string;
  startsAt: string;
  endsAt: string;
  subject: string;
  teacher: string | null;
  teacherUserId: number | null;
  room: string | null;
  subgroup: string | null;
};
