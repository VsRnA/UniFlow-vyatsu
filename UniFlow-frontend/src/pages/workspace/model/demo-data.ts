export type Lesson = {
  id: string;
  title: string;
  kind: string;
  start: string;
  end: string;
  room: string;
  teacher: string;
  day: number;
  color: string;
};

export type Assignment = {
  id: string;
  title: string;
  course: string;
  due: string;
  status: 'Предстоит' | 'Сдано' | 'На проверке' | 'Проверено';
  grade?: string;
  variant?: string;
};

export type Course = {
  id: string;
  title: string;
  teacher: string;
  room: string;
  color: string;
  initials: string;
  progress: string;
};

export const courses: Course[] = [
  { id: 'db', title: 'Базы данных', teacher: 'А. И. Кузнецов', room: 'Ауд. 204', color: 'blue', initials: 'БД', progress: '2 задания требуют внимания' },
  { id: 'math', title: 'Математический анализ', teacher: 'Е. В. Соколова', room: 'Ауд. 312', color: 'gold', initials: 'МА', progress: 'Работа проверена' },
  { id: 'english', title: 'Английский язык', teacher: 'М. А. Волкова', room: 'Ауд. 118', color: 'teal', initials: 'АЯ', progress: 'Материалы обновлены' },
];

export const lessons: Lesson[] = [
  { id: 'l1', title: 'Математический анализ', kind: 'Лекция', start: '09:00', end: '10:30', room: 'Ауд. 312', teacher: 'Е. В. Соколова', day: 0, color: 'gold' },
  { id: 'l2', title: 'Базы данных', kind: 'Практика', start: '10:40', end: '12:10', room: 'Ауд. 204', teacher: 'А. И. Кузнецов', day: 0, color: 'blue' },
  { id: 'l3', title: 'Английский язык', kind: 'Семинар', start: '12:40', end: '14:10', room: 'Ауд. 118', teacher: 'М. А. Волкова', day: 0, color: 'teal' },
  { id: 'l4', title: 'Базы данных', kind: 'Лекция', start: '09:00', end: '10:30', room: 'Ауд. 204', teacher: 'А. И. Кузнецов', day: 1, color: 'blue' },
  { id: 'l5', title: 'Математический анализ', kind: 'Практика', start: '10:40', end: '12:10', room: 'Ауд. 312', teacher: 'Е. В. Соколова', day: 1, color: 'gold' },
  { id: 'l6', title: 'Английский язык', kind: 'Семинар', start: '12:40', end: '14:10', room: 'Ауд. 118', teacher: 'М. А. Волкова', day: 2, color: 'teal' },
  { id: 'l7', title: 'Базы данных', kind: 'Практика', start: '14:20', end: '15:50', room: 'Ауд. 204', teacher: 'А. И. Кузнецов', day: 3, color: 'blue' },
  { id: 'l8', title: 'Математический анализ', kind: 'Лекция', start: '09:00', end: '10:30', room: 'Ауд. 312', teacher: 'Е. В. Соколова', day: 4, color: 'gold' },
];

export const assignments: Assignment[] = [
  { id: 'a1', title: 'Лабораторная работа № 4', course: 'Базы данных', due: 'Сегодня, 23:59', status: 'Предстоит', variant: 'Вариант 12' },
  { id: 'a2', title: 'Ряд Тейлора: задачи', course: 'Математический анализ', due: '25 декабря, 18:00', status: 'Предстоит', variant: 'Вариант 3' },
  { id: 'a3', title: 'Нормализация таблиц', course: 'Базы данных', due: '22 декабря, 23:59', status: 'На проверке' },
  { id: 'a4', title: 'Technical vocabulary', course: 'Английский язык', due: '19 декабря, 23:59', status: 'Проверено', grade: '92 / 100' },
];

export const materials = [
  { title: 'Лекция 6. Нормальные формы', meta: 'PDF · 2,4 МБ · 18 декабря' },
  { title: 'Практическое занятие 4', meta: 'DOCX · 186 КБ · 16 декабря' },
  { title: 'Список литературы', meta: 'PDF · 940 КБ · 10 декабря' },
];

export const submissions = [
  { name: 'Мария Иванова', work: 'Лабораторная работа № 4', time: 'Сегодня, 10:42', file: 'lab_4_ivanova.pdf', status: 'На проверке' },
  { name: 'Дмитрий Петров', work: 'Лабораторная работа № 4', time: 'Сегодня, 09:18', file: 'БД_лаб4.docx', status: 'На проверке' },
  { name: 'Анна Смирнова', work: 'Нормализация таблиц', time: 'Вчера, 18:06', file: 'normal_forms.pdf', status: 'Проверено' },
];

export const members = [
  { name: 'Алексей Климов', role: 'Студент', initials: 'АК' },
  { name: 'Мария Иванова', role: 'Староста', initials: 'МИ' },
  { name: 'Дмитрий Петров', role: 'Студент', initials: 'ДП' },
  { name: 'Анна Смирнова', role: 'Студент', initials: 'АС' },
];

export const announcements = [
  { title: 'Изменение аудитории пары', course: 'Объявление курса · Базы данных', date: 'Сегодня, 08:15', text: 'Практическое занятие пройдёт в аудитории 204.' },
  { title: 'Срок сдачи лабораторной', course: 'Объявление курса · Базы данных', date: 'Вчера, 17:20', text: 'Работу можно отправить до 23:59 сегодня.' },
  { title: 'График консультаций', course: 'Объявление ВятГУ', date: '20 декабря', text: 'Опубликовано расписание консультаций преподавателей.' },
];
