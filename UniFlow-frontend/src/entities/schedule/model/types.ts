export type ScheduleItem = {
  id: number;
  groupCode: string;
  date: string;
  startsAt: string;
  endsAt: string;
  subject: string;
  lessonType?: string | null;
  teacher: string | null;
  teacherUserId: number | null;
  roomChanged?: boolean;
  room: string | null;
  subgroup: string | null;
};
