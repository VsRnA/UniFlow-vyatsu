export const groups = [
  'К выполнению',
  'Предстоящие',
  'На проверке',
  'Завершённые',
  'Просроченные',
] as const;
const database = 'Проектирование базы данных';
export const tasks = [
  {
    title: 'Лабораторная работа № 4',
    course: database,
    icon: 'laboratory',
    day: 25,
    time: '23:59',
    status: 'К сдаче',
    group: 0,
    tone: 'warning',
  },
  {
    title: 'Эссе: Information Technology',
    course: 'Английский язык',
    icon: 'essay',
    day: 26,
    time: '18:00',
    status: 'На доработку',
    group: 0,
    tone: 'warning',
  },
  {
    title: 'Нормализация БД',
    course: database,
    icon: 'test',
    day: 28,
    time: '23:59',
    status: 'Доступен',
    group: 0,
    tone: 'available',
    info: '10 вопросов · 20 мин · В оценку',
  },
  {
    title: 'Практическая работа № 5',
    course: 'Алгоритмы',
    icon: 'practice',
    day: 28,
    time: '18:00',
    status: 'К сдаче',
    group: 0,
    tone: 'warning',
  },
  {
    title: 'Основы алгоритмизации',
    course: 'Алгоритмы',
    icon: 'test',
    day: 26,
    time: '09:00',
    status: 'Ещё не открыт',
    group: 1,
    tone: 'neutral',
    info: '15 вопросов · 30 мин · В оценку',
  },
  {
    title: 'Лабораторная работа № 3',
    course: database,
    icon: 'laboratory',
    day: 22,
    time: '14:20',
    status: 'На проверке',
    group: 2,
    tone: 'neutral',
  },
  {
    title: 'Практическая работа № 3',
    course: 'Алгоритмы',
    icon: 'practice',
    day: 20,
    time: '16:00',
    status: '8 из 10 баллов',
    group: 3,
    tone: 'success',
  },
  {
    title: 'Лексика и грамматика',
    course: 'Английский язык',
    icon: 'test',
    day: 21,
    time: '12:00',
    status: 'Пройден · 8/10',
    group: 3,
    tone: 'success',
    info: '10 вопросов · Тренировочный',
  },
  {
    title: 'Отчёт по практике',
    course: 'Алгоритмы',
    icon: 'practice',
    day: 23,
    time: '18:00',
    status: 'Просрочено',
    group: 4,
    tone: 'error',
  },
  {
    title: 'Основы компьютерных сетей',
    course: 'Компьютерные сети',
    icon: 'test',
    day: 23,
    time: '23:59',
    status: 'Срок истёк',
    group: 4,
    tone: 'error',
    info: '12 вопросов · 25 мин · В оценку',
  },
] as const;
export type Task = (typeof tasks)[number];
export function discipline(task: Task) {
  return task.course === database ? 'Базы данных' : task.course;
}
export function statusLabel(task: Task) {
  return task.status === 'Доступен'
    ? 'Доступные'
    : task.group === 3 || task.group === 4
      ? groups[task.group]
      : task.status;
}
