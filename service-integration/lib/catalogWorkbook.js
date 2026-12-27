import ExcelJS from 'exceljs';

const column = (name, type, required, description) => ({ name, type, required, description });
const text = (name, required, description) => column(name, 'string', required, description);
const date = (name, required, description) => column(name, 'date', required, description);

export const DATASETS = [
  {
    name: 'faculties',
    label: 'Факультеты и подразделения',
    columns: [
      text('externalId', true, 'Устойчивый ID факультета в системе ВятГУ.'),
      text('name', true, 'Полное название.'),
      text('shortName', false, 'Короткое название.'),
      text('parentFacultyExternalId', false, 'ID родительского подразделения с листа faculties.'),
      text('status', true, 'active или inactive.'),
    ],
    example: ['example-faculty-01', 'Институт цифровых технологий', 'ИЦТ', '', 'active'],
  },
  {
    name: 'programs',
    label: 'Направления подготовки',
    columns: [
      text('externalId', true, 'Устойчивый ID направления.'),
      text('facultyExternalId', true, 'ID факультета с листа faculties.'),
      text('code', true, 'Код направления.'),
      text('name', true, 'Название направления.'),
      text('degreeLevel', false, 'Уровень образования.'),
      text('status', true, 'active или inactive.'),
    ],
    example: ['example-program-01', 'example-faculty-01', '09.03.03', 'Прикладная информатика', 'Бакалавриат', 'active'],
  },
  {
    name: 'academic-periods',
    label: 'Периоды обучения',
    columns: [
      text('externalId', true, 'Устойчивый ID учебного периода.'),
      text('code', false, 'Код периода.'),
      text('name', true, 'Название периода.'),
      date('startsOn', true, 'Первый день периода, формат ГГГГ-ММ-ДД.'),
      date('endsOn', true, 'Последний день периода, формат ГГГГ-ММ-ДД.'),
      text('status', true, 'active, inactive или archived.'),
    ],
    example: ['example-period-01', '2026-fall', 'Осенний семестр 2026/2027', '2026-09-01', '2027-01-31', 'active'],
  },
  {
    name: 'disciplines',
    label: 'Дисциплины',
    columns: [
      text('externalId', true, 'Устойчивый ID дисциплины.'),
      text('code', true, 'Код дисциплины.'),
      text('name', true, 'Название дисциплины.'),
      text('status', true, 'active, inactive или archived.'),
    ],
    example: ['example-discipline-01', 'BD-101', 'Базы данных', 'active'],
  },
  {
    name: 'groups',
    label: 'Учебные группы',
    columns: [
      text('externalId', true, 'Устойчивый ID учебной группы.'),
      text('facultyExternalId', true, 'ID факультета с листа faculties.'),
      text('programExternalId', true, 'ID направления с листа programs того же факультета.'),
      text('periodExternalId', true, 'ID периода с листа academic-periods.'),
      text('code', true, 'Код группы.'),
      text('name', true, 'Название группы.'),
      column('studyYear', 'integer', false, 'Курс обучения.'),
      text('status', true, 'active, inactive или archived.'),
    ],
    example: ['example-group-01', 'example-faculty-01', 'example-program-01', 'example-period-01', 'ПИ-01', 'ПИ-01-26', 1, 'active'],
  },
  {
    name: 'people',
    label: 'Студенты и сотрудники',
    columns: [
      text('externalPersonId', true, 'Устойчивый вузовский ID человека.'),
      text('email', true, 'Вузовская почта; используется при привязке аккаунта.'),
      text('firstName', true, 'Имя.'),
      text('lastName', true, 'Фамилия.'),
      text('middleName', false, 'Отчество.'),
      text('personType', true, 'student или employee.'),
      text('status', true, 'active или inactive.'),
      text('claimCode', false, 'Одноразовый код для входа. Перед загрузкой храните файл в защищённом месте.'),
      column('claimCodeExpiresAt', 'datetime', false, 'Срок действия кода в ISO 8601, например 2026-12-24T12:00:00Z.'),
    ],
    examples: [
      ['example-student-01', 'student@example.vyatsu.ru', 'Алексей', 'Примеров', 'Иванович', 'student', 'active', '', ''],
      ['example-teacher-01', 'teacher@example.vyatsu.ru', 'Анна', 'Примерова', 'Сергеевна', 'employee', 'active', '', ''],
    ],
  },
  {
    name: 'memberships',
    label: 'Членство в группах',
    columns: [
      text('externalId', true, 'Устойчивый ID членства.'),
      text('personExternalId', true, 'ID человека с листа people.'),
      text('groupExternalId', true, 'ID группы с листа groups.'),
      text('periodExternalId', true, 'ID периода с листа academic-periods; должен совпасть с периодом группы.'),
      text('role', true, 'student, teacher или curator.'),
      date('validFrom', false, 'Дата начала действия, формат ГГГГ-ММ-ДД.'),
      date('validTo', false, 'Дата окончания действия, формат ГГГГ-ММ-ДД.'),
      text('status', true, 'active или inactive.'),
      column('semester', 'integer', false, 'Номер семестра с начала обучения (1–24).'),
      text('subgroup', false, 'Подгруппа студента, до 64 символов.'),
    ],
    examples: [
      ['example-membership-01', 'example-student-01', 'example-group-01', 'example-period-01', 'student', '2026-09-01', '2027-01-31', 'active', 3, '1'],
      ['example-membership-02', 'example-teacher-01', 'example-group-01', 'example-period-01', 'teacher', '2026-09-01', '2027-01-31', 'active'],
    ],
  },
  {
    name: 'teaching-assignments',
    label: 'Назначения преподавателей',
    columns: [
      text('externalId', true, 'Устойчивый ID назначения.'),
      text('disciplineExternalId', true, 'ID дисциплины с листа disciplines.'),
      text('groupExternalId', true, 'ID группы с листа groups.'),
      text('periodExternalId', true, 'ID периода; должен совпасть с периодом группы.'),
      text('teacherExternalId', true, 'ID сотрудника с листа people.'),
      date('validFrom', false, 'Дата начала действия, формат ГГГГ-ММ-ДД.'),
      date('validTo', false, 'Дата окончания действия, формат ГГГГ-ММ-ДД.'),
      text('status', true, 'active, inactive или archived.'),
    ],
    example: ['example-assignment-01', 'example-discipline-01', 'example-group-01', 'example-period-01', 'example-teacher-01', '2026-09-01', '2027-01-31', 'active'],
  },
  {
    name: 'schedule',
    label: 'Расписание',
    scopeColumns: ['scopeGroupExternalId', 'scopeFrom', 'scopeTo'],
    columns: [
      text('scopeGroupExternalId', true, 'Один ID группы на весь снимок расписания.'),
      date('scopeFrom', true, 'Начало полного диапазона снимка, формат ГГГГ-ММ-ДД.'),
      date('scopeTo', true, 'Конец полного диапазона снимка, формат ГГГГ-ММ-ДД.'),
      text('externalId', true, 'Устойчивый ID занятия.'),
      text('assignmentExternalId', false, 'ID назначения с листа teaching-assignments.'),
      date('date', true, 'Дата занятия, формат ГГГГ-ММ-ДД.'),
      text('subject', true, 'Название дисциплины.'),
      text('startsAt', true, 'Время начала, ЧЧ:ММ.'),
      text('endsAt', true, 'Время окончания, ЧЧ:ММ.'),
      text('room', false, 'Аудитория.'),
      text('teacher', false, 'Имя преподавателя для отображения.'),
      text('lessonType', true, 'Тип занятия.'),
      text('subgroup', false, 'Подгруппа.'),
      text('status', true, 'active или cancelled.'),
    ],
    example: ['example-group-01', '2026-09-01', '2026-09-30', 'example-lesson-01', 'example-assignment-01', '2026-09-02', 'Базы данных', '09:00', '10:30', 'Ауд. 101', 'А. Примеров', 'Лекция', '', 'active'],
  },
];

export function getCatalogTemplateManifest() {
  return {
    templateVersion: 1,
    fileName: 'vyatsu-catalog-template-v1.xlsx',
    downloadPath: '/api/integration/v1/templates/catalog.xlsx',
    importPath: '/api/integration/v1/imports/excel',
    sourceVersionCell: 'Инструкция!B2',
    maxRowsPerDataset: 500,
    importOrder: DATASETS.map(({ name }) => name),
    sheets: DATASETS.map(({ name, label, columns }) => ({
      name,
      label,
      columns,
    })),
  };
}

export async function createCatalogWorkbook() {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'UniFlow';
  workbook.subject = 'Шаблон импорта данных ВятГУ';
  workbook.title = 'Шаблон импорта данных ВятГУ';
  workbook.company = 'UniFlow';
  workbook.created = new Date();

  const instructions = workbook.addWorksheet('Инструкция');
  instructions.columns = [{ width: 30 }, { width: 82 }];
  instructions.addRows([
    ['Шаблон импорта данных ВятГУ'],
    ['sourceVersion', `vyatsu-${new Date().toISOString().slice(0, 10)}-01`],
    ['Порядок листов', DATASETS.map(({ name }) => name).join(' → ')],
    ['Порядок загрузки', 'Заполните нужные листы и загрузите файл через POST /api/integration/v1/imports/excel. Связанные сущности проверяются в указанном порядке.'],
    ['Внешние ID', 'Заполняйте идентификаторы как текст. Сохраняйте один и тот же ID между всеми листами и загрузками.'],
    ['Даты', 'Даты указывайте как ГГГГ-ММ-ДД. Время занятий указывайте как ЧЧ:ММ.'],
    ['Примеры', 'Лист Примеры показывает форму записей. Эти строки не загружаются. Заполняйте листы с именами наборов данных.'],
    ['Расписание', 'Каждая строка листа schedule относится к одной группе и одному полному диапазону дат. Для пустого диапазона используйте JSON API с пустым records.'],
    ['Коды привязки', 'Одноразовые коды в листе people загружайте только через защищённый API. Ограничьте доступ к файлу до отправки и удалите рабочую копию после импорта.'],
    ['Повторная загрузка', 'Передавайте новый Idempotency-Key для новой версии файла. Для безопасного повтора того же файла используйте исходный ключ.'],
  ]);
  instructions.getRow(1).font = { bold: true, size: 15, color: { argb: 'FF203864' } };
  instructions.getColumn(1).font = { bold: true, color: { argb: 'FF203864' } };
  instructions.getColumn(2).alignment = { wrapText: true, vertical: 'top' };
  instructions.getRow(1).height = 26;
  for (let rowNumber = 3; rowNumber <= 10; rowNumber += 1) instructions.getRow(rowNumber).height = 32;

  for (const dataset of DATASETS) {
    const worksheet = workbook.addWorksheet(dataset.name);
    worksheet.views = [{ state: 'frozen', ySplit: 1 }];
    worksheet.columns = dataset.columns.map(({ name, type }) => ({
      header: name,
      key: name,
      width: Math.min(Math.max(name.length + 5, 18), 34),
      style: { numFmt: type === 'date' ? 'yyyy-mm-dd' : type === 'datetime' ? 'yyyy-mm-dd hh:mm' : '@' },
    }));
    worksheet.getRow(1).height = 28;
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF203864' } };
    worksheet.getRow(1).alignment = { vertical: 'middle', wrapText: true };
    dataset.columns.forEach((field, index) => {
      worksheet.getCell(1, index + 1).note = `${field.required ? 'Обязательно. ' : 'Необязательно. '}${field.description}`;
    });
  }

  const examples = workbook.addWorksheet('Примеры');
  examples.columns = [{ width: 24 }, ...Array.from({ length: 14 }, () => ({ width: 22 }))];
  let rowNumber = 1;
  for (const dataset of DATASETS) {
    examples.getCell(rowNumber, 1).value = dataset.name;
    examples.getCell(rowNumber, 1).font = { bold: true, color: { argb: 'FF203864' } };
    rowNumber += 1;
    const headers = dataset.columns.map(({ name }) => name);
    const headerRow = examples.addRow(headers);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF203864' } };
    const exampleRows = dataset.examples || [dataset.example];
    examples.addRows(exampleRows);
    rowNumber += exampleRows.length + 2;
  }
  examples.getColumn(1).width = 28;
  for (let index = 2; index <= 14; index += 1) examples.getColumn(index).width = 24;
  examples.views = [{ state: 'frozen', ySplit: 1 }];
  examples.getCell('A1').note = 'Примеры на этом листе не импортируются.';

  return workbook;
}
