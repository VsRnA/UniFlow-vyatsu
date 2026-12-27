const students = [
  ['anna.ivanova', 'Иванова Анна Павловна'],
  ['ilya.orlov', 'Орлов Илья Сергеевич'],
  ['maria.kuznetsova', 'Кузнецова Мария Олеговна'],
  ['nikita.zaytsev', 'Зайцев Никита Андреевич'],
  ['irina.volkova', 'Волкова Ирина Юрьевна'],
  ['daria.belova', 'Белова Дарья Игоревна'],
  ['anton.popov', 'Попов Антон Олегович'],
  ['sofia.guseva', 'Гусева Софья Алексеевна'],
  ['vera.sokolova', 'Соколова Вера Ивановна'],
  ['pavel.krylov', 'Крылов Павел Максимович'],
  ['oleg.melnikov', 'Мельников Олег Романович'],
  ['alina.fomina', 'Фомина Алина Дмитриевна'],
];

const subjects = [
  ['olga.smirnova', 'Смирнова Ольга Викторовна', 'Базы данных', 'https://www.postgresql.org/docs/current/',
    ['Ключи и связи', 'Нормализация', 'Группировка в SQL', 'Соединение таблиц', 'Индексы', 'Транзакции'],
    ['Что связывает две таблицы?', 'Внешний ключ', 'Сортировка', 'Комментарий'],
    ['Как отфильтровать группы?', 'HAVING', 'LIMIT', 'OFFSET']],
  ['alexey.ryabov', 'Рябов Алексей Петрович', 'Компьютерные сети', 'https://www.rfc-editor.org/rfc/rfc1918',
    ['Модель OSI', 'Кадры Ethernet', 'Адресация IPv4', 'Подсети', 'Маршрутизация', 'Служба DNS'],
    ['Сколько бит в IPv4-адресе?', '32', '64', '128'],
    ['Какой протокол разрешает доменные имена?', 'DNS', 'FTP', 'SSH']],
  ['elena.lebedeva', 'Лебедева Елена Николаевна', 'Алгоритмы и структуры данных', 'https://algs4.cs.princeton.edu/',
    ['Сложность алгоритмов', 'Линейный поиск', 'Стек и очередь', 'Сортировка слиянием', 'Деревья', 'Обход графа'],
    ['Какой принцип использует стек?', 'LIFO', 'FIFO', 'Случайный выбор'],
    ['Что требуется для двоичного поиска в массиве?', 'Упорядоченность', 'Чётный размер', 'Только целые числа']],
  ['sergey.morozov', 'Морозов Сергей Александрович', 'Технологии программирования', 'https://docs.python.org/3/tutorial/',
    ['Типы данных', 'Функции', 'Коллекции', 'Исключения', 'Модули', 'Модульные тесты'],
    ['Как объявить функцию в Python?', 'def', 'func', 'let'],
    ['Какая коллекция хранит пары ключ и значение?', 'dict', 'list', 'set']],
  ['maxim.titov', 'Титов Максим Ильич', 'Распределённые системы', 'https://docs.nats.io/',
    ['Обмен сообщениями', 'Очереди', 'Подписки', 'Репликация', 'Доставка событий', 'Отказоустойчивость'],
    ['Как называется отправитель события?', 'Издатель', 'Подписчик', 'Прокси'],
    ['Что позволяет безопасно повторить запрос?', 'Идемпотентность', 'Сжатие', 'Шифрование']],
  ['nina.kotova', 'Котова Нина Валерьевна', 'Анализ данных', 'https://pandas.pydata.org/docs/',
    ['Очистка данных', 'Пропуски', 'Выборка', 'Корреляция', 'Регрессия', 'Проверка модели'],
    ['Что разделяет упорядоченный ряд пополам?', 'Медиана', 'Мода', 'Размах'],
    ['Где оценивают итоговое качество модели?', 'На тестовой выборке', 'На одном примере', 'На обучающих данных']],
];

export function cohort(date, isolated) {
  const year = Number(date.slice(0, 4)) - Number(date.slice(5, 7) < '09');
  const spring = date.slice(5, 7) >= '02' && date.slice(5, 7) < '09';
  const programs = [
    ['09.03.01', 'Информатика и вычислительная техника', 'ИВТб', 2],
    ['09.03.04', 'Программная инженерия', 'ПИб', 3],
    ['09.04.01', 'Информатика и вычислительная техника', 'ИВТм', 2],
  ].map(([code, name, prefix, studyYear], index) => ({
    code, name, studyYear, semester: studyYear * 2 - Number(!spring),
    level: code.includes('.04.') ? 'Магистратура' : 'Бакалавриат',
    group: prefix + '-' + String(year - studyYear + 1).slice(-2) + '01-01' + (isolated ? '-ДЕМО' : ''),
    subjects: [0, 1, 2, 3].map(i => (index * 2 + i) % subjects.length),
  }));
  function person(login, name, role, groups) {
    const [lastName, firstName, middleName] = name.split(' ');
    const key = 'favt3-' + login;
    const domain = role === 'teacher' ? 'vyatsu.example.org' : 'student.vyatsu.example.org';
    return { key, firstName, lastName, middleName, name, role, groups, group: groups[0],
      externalPersonId: key, email: login + '@' + domain };
  }
  const people = students.map(([login, name], i) => {
    const program = programs[Math.floor(i / 4)];
    return { ...person(login, name, i % 4 === 1 ? 'leader' : 'student', [program.group]),
      semester: program.semester, subgroup: String(i % 2 + 1) };
  });
  const disciplines = subjects.map(([login, name, subject, url, topics, ...test], index) => {
    const groups = programs.filter(p => p.subjects.includes(index)).map(p => p.group);
    const teacher = person(login, name, 'teacher', groups);
    people.push({ ...teacher, subject });
    const questions = test.map(([prompt, answer, a, b], i) => ({
      prompt, choices: i ? [a, answer, b] : [answer, a, b], correct: i,
    }));
    return { subject, url, topics, questions, teacher, index };
  });
  return { programs, people, disciplines, groups: programs.map(p => p.group), date, year };
}

export function directory({ programs, people }, codes) {
  const entry = ({ name, email, role }) => ({ name, role, email, code: codes[email] ?? null });
  return {
    faculty: 'ФАВТ ВятГУ',
    groups: programs.map(({ group, level, code, name, semester }) => ({
      group, level, program: code + ' ' + name, semester,
      students: people.filter(p => p.role !== 'teacher' && p.group === group).map(entry),
    })),
    teachers: people.filter(p => p.role === 'teacher').map(p => ({
      ...entry(p), subject: p.subject, groups: p.groups,
    })),
  };
}

export function demoDaysOff(date) {
  const holidays = [];
  for (let day = -70; day <= 21; day++) {
    const current = new Date(Date.parse(date + 'T12:00:00Z') + day * 86400000);
    const key = current.toISOString().slice(0, 10);
    if (current.getUTCDay() === 0 || key.endsWith('-01-01')) holidays.push({ day, date: key });
  }
  return holidays;
}
