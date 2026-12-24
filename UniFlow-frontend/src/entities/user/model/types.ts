export type StudyGroup = {
  id: number;
  code: string;
  name: string;
};

export type CurrentUser = {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  middleName: string | null;
  roles: string[];
  selectedGroupId: number | null;
  selectedGroup: StudyGroup | null;
};

export type GroupMembership = StudyGroup & {
  role: 'student' | 'teacher' | 'leader';
};
