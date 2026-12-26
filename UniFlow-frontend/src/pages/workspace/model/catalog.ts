import type { Assignment, Course, Material } from './learning';

export function announcementSource(courses: Course[], courseId?: number | null) {
  if (courseId == null) return 'Университет';
  return courses.find((course) => course.id === courseId)?.name ?? 'Курс недоступен';
}

export function searchCatalog<T extends Material>(
  term: string,
  courses: Course[],
  tasks?: Assignment[],
  materials?: T[],
) {
  const query = term.trim().toLowerCase();
  const matches = (text: string) => text.toLowerCase().includes(query);
  return {
    found: courses.filter((course) => matches(course.name)),
    assignments: tasks?.filter((task) => matches(task.title + ' ' + task.instructions)),
    resources: materials?.filter((item) => matches(item.title + ' ' + (item.description ?? ''))),
  };
}
