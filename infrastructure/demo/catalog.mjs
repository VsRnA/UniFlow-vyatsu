import { readFileSync } from 'node:fs';
import importBatch from './controllers/catalog/srv/importBatch.js';
import { sequelize } from './infrastructure/sequelize.js';

const { programs, people, year, disciplines, lessons, isolated, date, ids } = JSON.parse(readFileSync(0, 'utf8'));
const prefix = isolated ? 'favt3-' : '';
const period = year + '/' + (year + 1);
const periodExternalId = prefix + period;
const facultyExternalId = prefix + 'favt';
const save = (dataset, records, scope) => importBatch({
  sourceId: 'vyatsu', sourceVersion: 'demo-v1', dataset, records: records.map(record => ({ status: 'active', ...record })), scope,
});
try {
  await save('faculties', [{
    externalId: facultyExternalId, shortName: 'ФАВТ', name: 'Факультет автоматики и вычислительной техники',
  }]);
  await save('academic-periods', [{
    externalId: periodExternalId, name: period + ' учебный год',
    startsOn: year + '-09-01', endsOn: (year + 1) + '-08-31',
  }]);
  await save('programs', programs.map(({ code, name, level }) => ({
    externalId: prefix + code, code, name, degreeLevel: level, facultyExternalId,
  })));
  await save('groups', programs.map(({ group, code, studyYear }) => ({
    externalId: group, code: group, name: group, studyYear, facultyExternalId,
    programExternalId: prefix + code, periodExternalId,
  })));
  await save('people', people.map(({ firstName, lastName, middleName, externalPersonId, email, role }) => ({
    firstName, lastName, middleName, externalPersonId, email, status: 'active',
    personType: role === 'teacher' ? 'employee' : 'student',
  })));
  await save('memberships', people.flatMap(({ externalPersonId, groups, role, semester, subgroup }) =>
    groups.map((groupExternalId, i) => ({
      externalId: externalPersonId + (i ? '-' + i : ''), personExternalId: externalPersonId, groupExternalId,
      periodExternalId, role: role === 'leader' ? 'curator' : role, status: 'active', semester, subgroup,
    }))));
  await save('disciplines', disciplines.map(({ subject, index }) => ({
    externalId: 'favt3-subject-' + index, code: 'ФАВТ-' + (index + 1), name: subject,
  })));
  for (const { group, subjects } of programs) {
    await save('teaching-assignments', subjects.map(i => ({
      externalId: 'favt3-' + group + '-' + i, disciplineExternalId: 'favt3-subject-' + i,
      groupExternalId: group, teacherExternalId: disciplines[i].teacher.externalPersonId,
      periodExternalId,
    })));
    const records = lessons.filter(l => l.groupExternalId === group);
    await save('schedule', records, { groupExternalId: group, from: records[0].date, to: records.at(-1).date });
  }
  const news = [
    ['Проектные команды ФАВТ', 'На кафедре открыта запись в команды по разработке сервисов для кампуса.'],
    ['Практикум по сетевым технологиям', 'В лаборатории корпуса № 1 можно проверить настройки маршрутизаторов на учебном стенде.'],
    ['Электронные ресурсы библиотеки', 'Методические пособия по программированию доступны в электронном каталоге ВятГУ.'],
    ['Студенческая конференция', 'Магистранты представят результаты исследований по анализу данных и распределённым системам.'],
    ['Промежуточная аттестация', 'Перед сессией проверьте оценки за лабораторные работы и сроки пересдач в личном кабинете.'],
    ['Консультации ФАВТ', 'В расписании групп опубликованы аудитории и время консультаций перед экзаменами.'],
  ];
  for (const [i, [title, body]] of news.entries()) {
    const published = new Date(Date.parse(date + 'T11:00:00+03:00') - [65, 50, 37, 22, 8, 1][i] * 86400000);
    const card = {
      cover: i === 2 ? 'library' : 'seminar', publisher: 'ФАВТ ВятГУ', heading: title,
      date: published.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Europe/Kirov' }),
      sections: [{ heading: 'Студентам ФАВТ', text: body }],
    };
    await sequelize.query(`
      INSERT INTO announcements(title,body,card,created_by_user_id,published_at,created_at,updated_at)
      SELECT $1::varchar(255),$2::text,$3::jsonb,$4::integer,$5::timestamptz,$5,$5
      WHERE NOT EXISTS (SELECT FROM announcements WHERE title=$1 AND created_by_user_id=$4)`,
    { bind: [title, body, JSON.stringify(card), ids[disciplines[i].teacher.key], published] });
  }
} finally {
  await sequelize.close();
}
