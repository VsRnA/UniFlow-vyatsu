type Work = [title: string, day: number, score: string, icon: 'practice' | 'laboratory' | 'essay'];
export type Subject = {
  title: string;
  instructor: string;
  artwork: 'database' | 'english' | 'math' | 'algorithms' | 'physics' | 'programming';
  works: Work[];
  previous: [string, string];
  exam?: [date: string, location: string];
  final?: [score: string, day: number, description?: string];
};
export const subjects: Subject[] = [
  {
    title: 'Базы данных',
    instructor: 'Смирнова О. В.',
    artwork: 'database',
    previous: ['5', '4'],
    exam: ['26 дек.', '10:00 · корпус 1, ауд. 304'],
    works: [
      ['Лабораторная № 4', 24, '8 из 10', 'laboratory'],
      ['Нормализация БД', 23, '8 из 10', 'practice'],
      ['Лабораторная № 3', 21, '8 из 10', 'laboratory'],
      ['Практическая № 2', 18, 'На проверке', 'practice'],
      ['Лабораторная № 2', 12, '9 из 10', 'laboratory'],
      ['Реляционные модели', 5, 'Зачтено', 'essay'],
    ],
  },
  {
    title: 'Английский язык',
    instructor: 'Соколова Е. А.',
    artwork: 'english',
    previous: ['Зачтено', 'Зачтено'],
    final: ['Зачтено', 23],
    works: [
      ['Эссе · IT', 22, 'Зачтено', 'essay'],
      ['Лексика и грамматика', 19, '8 из 10', 'practice'],
      ['Устный ответ', 14, 'Зачтено', 'essay'],
    ],
  },
  {
    title: 'Алгоритмы',
    instructor: 'Кузнецов Д. С.',
    artwork: 'algorithms',
    previous: ['4', '5'],
    exam: ['28 дек.', '12:00 · корпус 2, ауд. 215'],
    works: [
      ['Практическая № 3', 20, '8 из 10', 'practice'],
      ['Алгоритмы сортировки', 15, 'На проверке', 'laboratory'],
      ['Тест № 1', 10, '9 из 10', 'practice'],
    ],
  },
  {
    title: 'Математика',
    instructor: 'Иванов М. А.',
    artwork: 'math',
    previous: ['5', '4'],
    final: ['5', 22, 'Отлично'],
    works: [
      ['Интегралы', 19, '19 из 20', 'practice'],
      ['Производные', 15, '9 из 10', 'practice'],
      ['Контрольная № 1', 8, '17 из 20', 'essay'],
    ],
  },
  {
    title: 'Физика',
    instructor: 'Петрова А. Н.',
    artwork: 'physics',
    previous: ['4', '5'],
    final: ['4', 21, 'Хорошо'],
    works: [
      ['Лабораторная № 2', 18, 'Зачтено', 'laboratory'],
      ['Механика', 3, '8 из 10', 'practice'],
    ],
  },
  {
    title: 'Программирование',
    instructor: 'Волков И. С.',
    artwork: 'programming',
    previous: ['Зачтено', 'Зачтено'],
    exam: ['30 дек.', '09:00 · корпус 1, ауд. 312'],
    works: [
      ['Структуры данных', 19, 'На проверке', 'practice'],
      ['Практическая № 1', 4, '10 из 10', 'practice'],
    ],
  },
];
export const semesters = ['3 семестр · 2026/27', '2 семестр · 2025/26', '1 семестр · 2025/26'];
export const statuses = ['Все статусы', 'Проверено', 'На проверке', 'Не сдано', 'Оспаривается'];
export const disciplines = ['Все дисциплины', ...subjects.map((item) => item.title)];
export function subjectRows(semester: string, status: string) {
  const term = semesters.indexOf(semester);
  return subjects.flatMap((item) => {
    const count = item.works.length;
    const pending = item.works.filter((work) => work[2] === 'На проверке').length;
    const score = term ? item.previous[term - 1] : item.final?.[0];
    if (status === 'На проверке' && (term || !pending)) return [];
    if (status === 'Не сдано' || status === 'Оспаривается') return [];
    let result = 'Проверено ' + (count - pending) + ' из ' + count;
    if (status === 'На проверке') result = '1 работа на проверке';
    if (term)
      result =
        (score === 'Зачтено' ? 'Зачёт' : 'Экзамен') + ' · ' + (term === 1 ? 'июнь' : 'январь') + ' 2026';
    return [{ item, result, score, archived: !!term }];
  });
}
