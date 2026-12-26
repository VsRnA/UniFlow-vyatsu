import test from 'node:test';
import assert from 'node:assert/strict';
import { announcementSource, searchCatalog } from '../src/pages/workspace/model/catalog.ts';

const courses = [{ id: 7, name: 'Физика' }];

test('Источник объявления различает вуз, курс и недоступный курс', () => {
  assert.equal(announcementSource(courses, null), 'Университет');
  assert.equal(announcementSource(courses, 7), 'Физика');
  assert.equal(announcementSource(courses, 8), 'Курс недоступен');
});

test('Поиск сохраняет привязку к курсу и учитывает описания', () => {
  const tasks = [{ courseId: 7, title: 'Расчёт', instructions: 'Физика движения' }];
  const materials = [{ title: 'Лекции', description: 'Физика', course: courses[0] }];
  const result = searchCatalog(' ФИЗИКА ', courses, tasks, materials);
  assert.deepEqual(result, { found: courses, assignments: tasks, resources: materials });
  assert.deepEqual(searchCatalog('нет', courses, [], [{ title: 'Файл', description: null }]).resources, []);
  assert.equal(searchCatalog('нет', courses).resources, undefined);
});
