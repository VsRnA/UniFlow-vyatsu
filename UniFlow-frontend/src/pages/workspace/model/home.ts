export type HomeDestination = 'home' | 'schedule' | 'courses' | 'tasks' | 'profile' | 'attendance' | 'grades';

export const demoStudent = {
  name: 'Анна',
  group: 'ИТ-21',
  day: 'Среда, 23 декабря',
};

export const demoAssignments = [
  { title: 'Лабораторная № 4', course: 'Базы данных', due: 'Сегодня', time: '23:59', artwork: 'laboratory' as const },
  { title: 'Эссе по английскому', course: 'Английский язык', due: '25 дек.', time: '18:00', artwork: 'essay' as const },
  { title: 'Практическая № 6', course: 'Алгоритмы', due: '26 дек.', time: '23:59', artwork: 'practice' as const },
];

export const demoLessons = [
  { time: '12:00', end: '13:30', title: 'Английский язык', description: 'Практика · Соколова Е. А.', place: 'Корпус 1 · ауд. 312', changed: false },
  { time: '13:50', end: '15:20', title: 'Алгоритмы', description: 'Лекция · Кузнецов Д. С.', place: 'Корпус 2 · ауд. 215', changed: true },
];

export const demoCourses = [
  { name: 'Базы данных', progress: '4 задания · следующая работа сегодня', artwork: 'database' as const },
  { name: 'Английский язык', progress: 'Новый материал · Unit 5', artwork: 'english' as const },
  { name: 'Алгоритмы', progress: 'Лекция сегодня в 13:50', artwork: 'algorithms' as const },
];
