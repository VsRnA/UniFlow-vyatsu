export const questions = [
  {
    prompt: 'Что требуется для первой нормальной формы?',
    options: [
      'Атомарные значения полей',
      'Отсутствие внешних ключей',
      'Один столбец в таблице',
      'Отсутствие связей',
    ],
    correct: [0],
  },
  {
    prompt: 'Какие аномалии помогает устранить нормализация?',
    options: ['Вставки', 'Обновления', 'Удаления', 'Сортировки'],
    correct: [0, 1, 2],
  },
  {
    prompt: 'Таблица в третьей нормальной форме всегда находится во второй нормальной форме.',
    options: ['Верно', 'Неверно'],
    correct: [0],
  },
  { prompt: 'Какой аббревиатурой обозначают первую нормальную форму?', correct: '1НФ' },
  {
    prompt: 'Какую зависимость устраняют при переходе ко второй нормальной форме?',
    options: [
      'Частичную зависимость неключевого атрибута от составного ключа',
      'Любую функциональную зависимость',
      'Зависимость между таблицами',
    ],
    correct: [0],
  },
  {
    prompt: 'Какой ключ однозначно определяет строку таблицы?',
    options: ['Внешний ключ', 'Первичный ключ', 'Любой индекс'],
    correct: [1],
  },
  {
    prompt: 'Внешний ключ обязательно должен содержать уникальные значения.',
    options: ['Верно', 'Неверно'],
    correct: [1],
  },
  {
    prompt: 'Что означает запись A → B?',
    options: ['A определяет B', 'B определяет A', 'A и B всегда равны'],
    correct: [0],
  },
  { prompt: 'Как называется разделение отношения на несколько отношений?', correct: 'Декомпозиция' },
  {
    prompt: 'Какие свойства желательны при декомпозиции?',
    options: ['Соединение без потерь', 'Сохранение зависимостей', 'Увеличение избыточности'],
    correct: [0, 1],
  },
];
export type Answer = number[] | string;
export const example: Answer[] = [[0], [0, 1, 2], [0], '1НФ', [0], [0], [1], [0], 'Декомпозиция', [0]];
export function isCorrect(answer: Answer, index: number) {
  const { correct } = questions[index];
  if (typeof answer === 'string')
    return answer.replace(/\s/g, '').toLowerCase() === String(correct).toLowerCase();
  return [...answer].sort().join() === String(correct);
}
export function initialTest() {
  const value = new URLSearchParams(location.search).get('test');
  return value !== null && /^([0-9]|[12]\d|3[0-3])$/.test(value) ? Number(value) : null;
}

// Индексы кадров в секциях Desktop и Mobile, также доступны через ?test=…
export enum TestScreen {
  Conditions = 0,
  Start = 1,
  Empty = 2,
  First = 3,
  Q2 = 4,
  Q3 = 5,
  ShortAnswer = 6,
  Q5 = 7,
  Q6 = 8,
  Q7 = 9,
  Q8 = 10,
  Q9 = 11,
  Final = 12,
  Overview = 13,
  Incomplete = 14,
  Confirm = 15,
  Result = 16,
  History = 17,
  ReviewedResult = 18,
  Review = 19,
  Exit = 20,
  Resume = 21,
  Offline = 22,
  Syncing = 23,
  SaveError = 24,
  Timeout = 25,
  Unsent = 26,
  AutoResult = 27,
  Locked = 28,
  Expired = 29,
  Exhausted = 30,
  Untimed = 31,
  Retry = 32,
  FirstHistory = 33,
}
