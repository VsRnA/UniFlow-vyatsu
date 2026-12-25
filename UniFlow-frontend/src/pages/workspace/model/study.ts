export type StudyTab = 'materials' | 'assignments' | 'announcements';

export const studyCourses = [
  { id: 'database', name: 'Базы данных', teacher: 'Смирнова О. В.', artwork: 'database' as const, activity: '2 задания к сдаче', fresh: true },
  { id: 'english', name: 'Английский язык', teacher: 'Соколова Е. А.', artwork: 'english' as const, activity: '1 задание к сдаче', fresh: false },
  { id: 'algorithms', name: 'Алгоритмы', teacher: 'Кузнецов Д. С.', artwork: 'algorithms' as const, activity: '1 задание к сдаче', fresh: true },
  { id: 'math', name: 'Математика', teacher: 'Иванов М. А.', artwork: 'math' as const, activity: '', fresh: true },
  { id: 'physics', name: 'Физика', teacher: 'Петрова А. Н.', artwork: 'physics' as const, activity: '1 задание к сдаче', fresh: false },
  { id: 'programming', name: 'Программирование', teacher: 'Волков И. С.', artwork: 'programming' as const, activity: '', fresh: true },
];

export const studyMaterials = [
  { title: 'Проектирование реляционных БД', meta: 'PDF · 2,4 МБ · 23 дек.', fresh: true, artwork: 'pdf' as const },
  { title: 'Нормализация данных', meta: 'PDF · 1,8 МБ · 21 дек.', fresh: true, artwork: 'pdf' as const },
  { title: 'Практикум по SQL', meta: 'PDF · 3,1 МБ · 18 дек.', fresh: false, artwork: 'pdf' as const },
  { title: 'Реляционная модель данных', meta: 'PPTX · 4,6 МБ · 15 дек.', fresh: false, artwork: 'slides' as const },
  { title: 'Справочник PostgreSQL', meta: 'Ссылка · 10 дек.', fresh: false, artwork: 'link' as const },
];

export const studyAssignments = [
  { title: 'Лабораторная № 4', description: 'Проектирование базы данных', due: 'Сегодня', state: 'К сдаче', artwork: 'laboratory' as const },
  { title: 'Практическая № 5', description: 'Запросы SQL', due: '25 дек.', time: '18:00', state: 'К сдаче', artwork: 'practice' as const },
  { title: 'Лабораторная № 3', description: 'Реляционная модель', due: '21 дек.', state: 'На проверке', artwork: 'laboratory' as const },
  { title: 'Лабораторная № 2', description: 'Нормализация данных', due: '18 дек.', state: 'Проверено', artwork: 'laboratory' as const },
];

export const studyAnnouncements = [
  { title: 'Консультация перед зачётом', description: 'В четверг обсудим вопросы по лабораторным работам и подготовку к зачёту.', date: '23 дек.', fresh: true },
  { title: 'Материалы к лабораторной № 4', description: 'Добавила методические рекомендации и примеры проектирования базы данных. Используйте их при выполнении работы.', date: '21 дек.' },
  { title: 'Срок сдачи практической работы', description: 'Практическую работу № 5 необходимо сдать до 25 декабря, 18:00.', date: '18 дек.' },
];
