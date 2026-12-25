import { tasks } from './tasks';
import { studyCourses, studyMaterials } from './study';

export type Entry = {
  title: string;
  meta: string;
  icon: string;
  target: string;
  badge?: string;
  due?: string;
  time?: string;
  detail?: string;
};

export const notices: Entry[] = [
  {
    title: 'Изменилась аудитория',
    meta: 'Алгоритмы · корпус 2, ауд. 215 · 10:15',
    icon: 'calendar',
    target: 'schedule',
  },
  {
    title: 'Работа возвращена на доработку',
    meta: 'Эссе: Information Technology · 09:40',
    icon: 'chat',
    target: 'tasks',
  },
  {
    title: 'Срок сдачи сегодня',
    meta: 'Лабораторная работа № 4 · до 23:59 · 09:00',
    icon: 'clock',
    target: 'Лабораторная № 4',
  },
  {
    title: 'Новая оценка за работу',
    meta: 'Практическая работа № 3 · 8/10 · 18:20',
    icon: 'medal',
    target: 'grades',
  },
  {
    title: 'Добавлен учебный материал',
    meta: 'Нормализация данных · 14:05',
    icon: 'note',
    target: 'database',
  },
  { title: 'Ответ на обращение', meta: 'Вопрос по расписанию · 12:30', icon: 'chat', target: 'Обращения' },
];

export const shortcuts: Entry[] = [
  { title: 'Задания', meta: 'Все работы и тесты', icon: 'note', target: 'tasks' },
  { title: 'Расписание', meta: 'Занятия и аудитории', icon: 'calendar', target: 'schedule' },
  { title: 'Помощь и FAQ', meta: 'Ответы на вопросы', icon: 'help', target: 'Помощь и FAQ' },
];

function assignmentResult(task: (typeof tasks)[number]): Entry {
  const lab = task.title === 'Лабораторная работа № 4';
  const test = task.icon === 'test';
  return {
    title: task.title,
    meta: task.course,
    due: task.day + ' дек.',
    time: task.time,
    badge: task.status,
    detail: test ? 'Тест · ' + task.info : undefined,
    icon: test ? 'exam' : lab ? 'lab' : 'note',
    target: lab ? 'Лабораторная № 4' : task.title === 'Нормализация БД' ? task.title : 'tasks',
  };
}

const materialKeywords: Record<string, string> = {
  'Нормализация данных': 'базы данных',
  'Проектирование реляционных БД': 'проектирование схем',
  'Практикум по SQL': 'запросы',
};

export function searchWorkspace(value: string) {
  const query = value.trim().toLowerCase();
  const matches = (entry: Pick<Entry, 'title' | 'meta'>) =>
    (entry.title + ' ' + entry.meta).toLowerCase().includes(query);
  const courses = studyCourses
    .map((course) => ({
      title: course.name,
      meta: course.teacher + ' · 3 семестр',
      icon: course.id === 'database' ? 'database' : 'book',
      target: course.id,
    }))
    .filter(matches);
  const materials = studyMaterials
    .filter((item) => matches(item) || materialKeywords[item.title]?.includes(query))
    .map((item) => ({
      title: item.title,
      meta: item.meta,
      badge: item.fresh ? 'Новое' : undefined,
      icon: 'note',
      target: 'database',
    }));
  return [
    { title: 'Курсы', items: courses },
    {
      title: 'Задания',
      items: tasks
        .filter(
          (task) =>
            task.title.toLowerCase().includes(query) ||
            (task.group === 0 && task.course.toLowerCase().includes(query)),
        )
        .map(assignmentResult),
    },
    { title: 'Материалы', items: materials },
    { title: 'Разделы', items: shortcuts.filter(matches) },
  ].filter((group) => group.items.length);
}
