import { readFileSync } from 'node:fs';
import importBatch from './controllers/catalog/srv/importBatch.js';
import { sequelize } from './infrastructure/sequelize.js';

const { programs, people, date, disciplines, lessons, upgrade, isolated } = JSON.parse(readFileSync(0, 'utf8'));
const year = Number(date.slice(0, 4)) - Number(date.slice(5, 7) < '09');
const prefix = isolated ? 'demo-favt-' : '';
const period = year + '/' + (year + 1);
const periodExternalId = prefix + period;
const facultyExternalId = prefix + 'favt';
const save = (dataset, records) => importBatch({
  sourceId: 'vyatsu', sourceVersion: 'demo-v1', dataset, records,
});
try {
  if (!upgrade) {
    await save('faculties', [{
      externalId: facultyExternalId, code: 'ФАВТ', name: 'Факультет автоматики и вычислительной техники',
    }]);
    await save('academic-periods', [{
      externalId: periodExternalId, name: period + ' учебный год',
      startsAt: year + '-09-01', endsAt: (year + 1) + '-08-31',
    }]);
    await save('programs', programs.map(([code, name]) => ({
      externalId: prefix + code, code, name, facultyExternalId,
    })));
    await save('groups', programs.map(([programExternalId, , code]) => ({
      externalId: code, code, name: code, facultyExternalId, programExternalId: prefix + programExternalId, periodExternalId,
    })));
  }
  await save('people', people.map(({ firstName, lastName, externalPersonId, email, role }) => ({
    firstName, lastName, externalPersonId, email, status: 'active',
    personType: role === 'teacher' ? 'employee' : 'student',
  })));
  await save('memberships', people.map(({ externalPersonId, group, role }) => ({
    externalId: externalPersonId, personExternalId: externalPersonId, groupExternalId: group,
    periodExternalId, role: role === 'leader' ? 'curator' : role, status: 'active',
  })));
  if (!upgrade) {
    const groupExternalId = programs[0][2];
    await save('disciplines', disciplines.map((name, i) => ({ externalId: 'favt-' + i, name })));
    await save('teaching-assignments', disciplines.map((name, i) => ({
      externalId: 'demo-' + i, disciplineExternalId: 'favt-' + i, groupExternalId,
      teacherExternalId: 'demo-teacher', periodExternalId, name,
    })));
    await importBatch({
      sourceId: 'vyatsu', sourceVersion: 'demo-v1', dataset: 'schedule',
      scope: { groupExternalId, from: date, to: date },
      records: lessons.map(lesson => ({
        ...lesson, groupExternalId, assignmentExternalId: lesson.externalId,
      })),
    });
  }
} finally {
  await sequelize.close();
}
