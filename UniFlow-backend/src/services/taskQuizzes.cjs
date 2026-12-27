module.exports = async function seedTaskQuizzes(sequelize, transaction) {
  const [groups] = await sequelize.query(`
    SELECT g.id, q.teacher_id
    FROM study_groups g
    JOIN quizzes q ON q.group_id = g.id AND q.title = 'Основы SQL'
    JOIN external_identities i ON i.user_id = q.teacher_id
    WHERE i.provider = 'demo' AND i.application_id = 'local' AND i.external_user_id = 'teacher'
      AND g.is_active = 1 AND g.code IN ('ИВТб-2301-01', 'ИВТб-2301-01-ДЕМО', 'ИТ-21')
    FOR UPDATE
  `, { transaction });
  if (!groups.length) return;
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Kirov' }).format(new Date());
  const at = (days, time = '23:59') => new Date(Date.parse(day + 'T' + time + ':00+03:00') + days * 86400000);

  const tests = [
    {
      title: 'Нормализация БД', subject: 'Проектирование баз данных', minutes: 20, dueAt: at(5),
      questions: [
        ['Какая форма требует атомарных значений?', '1НФ', '2НФ без 1НФ', 'Только 4НФ'],
        ['Что исключает 2НФ для неключевого атрибута?', 'Частичную зависимость от составного ключа', 'Индекс', 'Внешний ключ'],
        ['Что обозначает X → Y?', 'X функционально определяет Y', 'X всегда больше Y', 'Y уникален'],
        ['Как называют минимальный суперключ?', 'Кандидатный ключ', 'Внешний ключ', 'Индекс'],
        ['Какой ключ выбирают из кандидатных?', 'Первичный', 'Сортировочный', 'Составной обязательно'],
        ['Что гарантирует декомпозиция без потерь?', 'Восстановление исходного отношения соединением', 'Ускорение всех запросов', 'Отсутствие ключей'],
        ['Что характерно для НФБК?', 'Каждый детерминант нетривиальной зависимости — суперключ', 'Нет внешних ключей', 'В таблице один столбец'],
        ['Как хранить несколько телефонов клиента в 1НФ?', 'Отдельными строками с идентификатором клиента', 'Списком через запятую', 'Строкой с переносами'],
        ['Что связывает заказ с существующим клиентом?', 'Внешний ключ', 'Значение по умолчанию', 'Сортировка'],
        ['Как называется потеря сведений о курсе при удалении последней записи на него?', 'Аномалия удаления', 'Блокировка', 'Каскадная вставка'],
      ],
    },
    {
      title: 'Основы алгоритмизации', subject: 'Алгоритмы', minutes: 30, opensAt: at(3, '09:00'), dueAt: at(7),
      questions: [
        ['Что задаёт порядок действий для решения задачи?', 'Алгоритм', 'Тип данных', 'Комментарий'],
        ['Что повторяет блок команд?', 'Цикл', 'Присваивание', 'Константа'],
        ['Что выбирает действие по условию?', 'Ветвление', 'Ввод', 'Сложение'],
        ['Как называют вызов функции из неё самой?', 'Рекурсия', 'Итератор', 'Слияние'],
        ['Что завершает рекурсию?', 'Базовый случай', 'Новый вызов', 'Имя функции'],
        ['Какой принцип у стека?', 'LIFO', 'FIFO', 'По приоритету'],
        ['Какой принцип у обычной очереди?', 'FIFO', 'LIFO', 'Случайный'],
        ['Что нужно для двоичного поиска в массиве чисел?', 'Упорядоченность', 'Чётная длина', 'Отсутствие нуля'],
        ['Сложность двоичного поиска в худшем случае?', 'O(log n)', 'O(n²)', 'O(1)'],
        ['Что хранит логическая переменная?', 'Истину или ложь', 'Только строки', 'Только дроби'],
        ['Чему равен остаток от деления 17 на 5?', '2', '3', '5'],
        ['Что возвращает операция AND для истины и лжи?', 'Ложь', 'Истину', 'Ошибку'],
        ['Сколько раз выполнится тело while с изначально ложным условием?', '0', '1', 'Бесконечно'],
        ['Какой индекс последнего элемента массива длины n при нумерации с нуля?', 'n − 1', 'n', 'n + 1'],
        ['Какой обход графа использует очередь?', 'В ширину', 'В глубину со стеком', 'Случайный'],
      ],
    },
    {
      title: 'Лексика и грамматика', subject: 'Английский язык', minutes: 15, training: true, dueAt: at(6),
      questions: [
        ['She … code every day.', 'writes', 'write', 'writing'],
        ['We … online yesterday.', 'were', 'are', 'was'],
        ['Choose the plural of “child”.', 'children', 'childs', 'childes'],
        ['I have … the file.', 'saved', 'save', 'saving'],
        ['What is a keyboard?', 'Клавиатура', 'Мышь', 'Экран'],
        ['This laptop is … than mine.', 'faster', 'fastest', 'fast'],
        ['He is … engineer.', 'an', 'a', 'many'],
        ['They … working now.', 'are', 'is', 'am'],
        ['Choose the past tense of “send”.', 'sent', 'sended', 'sending'],
        ['The meeting starts … noon.', 'at', 'on', 'to'],
      ],
    },
    {
      title: 'Основы компьютерных сетей', subject: 'Компьютерные сети', minutes: 25, dueAt: at(-1),
      questions: [
        ['Сколько бит в адресе IPv4?', '32', '64', '128'],
        ['Сколько бит в адресе IPv6?', '128', '32', '16'],
        ['Что преобразует доменное имя в IP-адрес?', 'DNS', 'FTP', 'SMTP'],
        ['Что автоматически выдаёт сетевые настройки?', 'DHCP', 'HTTP', 'IMAP'],
        ['Какое устройство маршрутизирует пакеты между сетями?', 'Маршрутизатор', 'Повторитель', 'Концентратор'],
        ['Какой протокол обеспечивает надёжную доставку потока байтов?', 'TCP', 'UDP', 'ARP'],
        ['Какой порт по умолчанию у HTTPS?', '443', '80', '25'],
        ['Сколько уровней в модели OSI?', '7', '4', '5'],
        ['Что обозначает LAN?', 'Локальная сеть', 'Спутник', 'Канал питания'],
        ['Какая маска соответствует /24 в IPv4?', '255.255.255.0', '255.255.0.0', '255.0.0.0'],
        ['Какой протокол используется для отправки почты?', 'SMTP', 'NTP', 'DNS'],
        ['Какой адрес относится к частным сетям?', '192.168.1.1', '8.8.8.8', '1.1.1.1'],
      ],
    },
  ];

  for (const { id, teacher_id: teacherId } of groups) {
    for (const { title, subject, minutes, training = false, opensAt = null, dueAt, questions } of tests) {
      const content = questions.map(([prompt, answer, ...choices], index) => {
        const correct = (index + title.length) % (choices.length + 1);
        choices.splice(correct, 0, answer);
        return { prompt, choices, correct };
      });
      await sequelize.query(`
        INSERT INTO quizzes
          (group_id, teacher_id, title, subject, minutes, training, opens_at, due_at, questions, created_at, updated_at)
        SELECT :id, :teacherId, :title, :subject, :minutes, :training, :opensAt, :dueAt, :content, NOW(), NOW()
        FROM study_groups g
        LEFT JOIN quizzes existing ON existing.group_id = g.id
          AND existing.teacher_id = :teacherId AND existing.title = :title
        WHERE g.id = :id AND existing.id IS NULL
      `, {
        replacements: { id, teacherId, title, subject, minutes, training, opensAt, dueAt, content: JSON.stringify(content) },
        transaction,
      });
    }
  }
};
