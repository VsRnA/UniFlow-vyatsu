const { DataTypes: T } = require('sequelize');

const articles = [
  {
    id: 1,
    category: 'Учёба и посещаемость',
    title: 'Как отметить посещение занятия?',
    icon: 'BulkClock',
    category_icon: 'BulkBook',
    popular: true,
    steps: [
      {
        title: 'Откройте текущее занятие',
        body: 'На главной или в расписании нажмите «Отметиться», когда преподаватель откроет перекличку.',
      },
      {
        title: 'Отсканируйте QR-код',
        body: 'Разрешите доступ к камере и наведите её на код преподавателя.',
      },
      {
        title: 'Проверьте статус',
        body: 'После сканирования отметка ожидает подтверждения. История доступна в разделе «Посещаемость».',
      },
    ],
  },
  {
    id: 2,
    category: 'Учёба и посещаемость',
    title: 'Что делать, если расписание изменилось?',
    icon: 'Calendar',
    category_icon: 'BulkBook',
    popular: false,
    steps: [
      {
        title: 'Откройте расписание',
        body: 'Проверьте предмет, время, корпус и аудиторию в актуальном расписании.',
      },
      {
        title: 'Проверьте уведомления',
        body: 'Об изменениях занятий появится уведомление в приложении.',
      },
      {
        title: 'Уточните информацию',
        body: 'Если данные не совпадают, создайте обращение в категории «Расписание».',
      },
    ],
  },
  {
    id: 3,
    category: 'Задания и оценки',
    title: 'Что делать, если не согласен с оценкой?',
    icon: 'BulkAward',
    category_icon: 'BulkAward',
    popular: true,
    steps: [
      {
        title: 'Откройте проверенную работу',
        body: 'Перейдите в задания или оценки и найдите результат проверки.',
      },
      {
        title: 'Уточните причину',
        body: 'Нажмите «Не согласна» и опишите, с чем именно вы не согласны. Данные работы будут приложены к обращению.',
      },
      {
        title: 'Следите за ответом',
        body: 'Ответ появится в разделе «Обращения». Изменение оценки выполняет уполномоченный сотрудник или преподаватель.',
      },
    ],
  },
  {
    id: 4,
    category: 'Задания и оценки',
    title: 'Где найти материалы к экзамену?',
    icon: 'BulkBook',
    category_icon: 'BulkAward',
    popular: false,
    steps: [
      {
        title: 'Перейдите к экзаменам',
        body: 'Откройте «Ещё» → «Оценки и экзамены» → «Экзамены».',
      },
      {
        title: 'Выберите дисциплину',
        body: 'Нажмите на нужный экзамен: в деталях доступны время, место и консультации.',
      },
      {
        title: 'Подготовьтесь',
        body: 'Откройте материалы преподавателя или тренировочный тест, если он добавлен.',
      },
    ],
  },
  {
    id: 5,
    category: 'Аккаунт и доступ',
    title: 'Как привязать другой мессенджер?',
    icon: 'BulkInfoCircle',
    category_icon: 'BulkInfoCircle',
    popular: true,
    steps: [
      {
        title: 'Откройте UniFlow через нужный канал',
        body: 'Запустите приложение из бота в MAX, VK или Telegram.',
      },
      {
        title: 'Подтвердите учётную запись',
        body: 'Следуйте инструкции привязки университетской записи. Используйте только свой вузовский аккаунт.',
      },
      {
        title: 'Проверьте подключение',
        body: 'Подключённые каналы отображаются в профиле.',
      },
    ],
  },
  {
    id: 6,
    category: 'Техническая помощь',
    title: 'Не получается открыть файл',
    icon: 'BulkNote',
    category_icon: 'BulkMessageQuestion',
    popular: false,
    steps: [
      {
        title: 'Проверьте подключение',
        body: 'Убедитесь, что есть интернет, и повторно откройте материал.',
      },
      {
        title: 'Попробуйте загрузить файл',
        body: 'Если документ не открывается в просмотрщике, воспользуйтесь доступным действием скачивания.',
      },
      {
        title: 'Сообщите об ошибке',
        body: 'Создайте обращение и укажите название курса, материала и описание ошибки.',
      },
    ],
  },
];

module.exports = {
  async up(queryInterface) {
    await queryInterface.createTable('grade_confirmations', {
      grade_id: { type: T.INTEGER.UNSIGNED, primaryKey: true },
      assignment_id: { type: T.INTEGER.UNSIGNED, allowNull: false },
      user_id: { type: T.INTEGER.UNSIGNED, allowNull: false, references: { model: 'users', key: 'id' } },
      group_id: {
        type: T.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'study_groups', key: 'id' },
      },
      created_at: { type: T.DATE, allowNull: false },
    });
    await queryInterface.createTable('support_categories', {
      id: { type: T.INTEGER.UNSIGNED, primaryKey: true },
      name: { type: T.STRING(64), allowNull: false, unique: true },
    });
    const categories = ['Учёба', 'Расписание', 'Посещаемость', 'Оценки', 'Аккаунт', 'Техническая проблема'];
    await queryInterface.bulkInsert('support_categories', categories.map((name, index) => ({
      id: index + 1, name,
    })), { ignoreDuplicates: true });
    const columns = await queryInterface.describeTable('student_threads');
    if (!columns.category) await queryInterface.addColumn('student_threads', 'category', T.STRING(64));
    if (!columns.stage) await queryInterface.addColumn('student_threads', 'stage', T.STRING(16));
    const messages = await queryInterface.describeTable('thread_messages');
    if (!messages.attachments) await queryInterface.addColumn('thread_messages', 'attachments', T.JSON);
    if (!messages.file_data) await queryInterface.addColumn('thread_messages', 'file_data', T.JSON);
    await queryInterface.createTable('faq_articles', {
      id: { type: T.INTEGER.UNSIGNED, primaryKey: true },
      category: { type: T.STRING(100), allowNull: false },
      title: { type: T.STRING(255), allowNull: false, unique: true },
      icon: { type: T.STRING(64), allowNull: false },
      category_icon: { type: T.STRING(64), allowNull: false },
      popular: { type: T.BOOLEAN, allowNull: false },
      steps: { type: T.JSON, allowNull: false },
    });
    const rows = articles.map((article) => ({ ...article, steps: JSON.stringify(article.steps) }));
    await queryInterface.bulkInsert('faq_articles', rows, { ignoreDuplicates: true });
  },
};
