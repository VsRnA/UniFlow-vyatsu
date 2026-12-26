import test from 'node:test';
import assert from 'node:assert/strict';
import { latestWorks, filterWorks } from '../src/pages/workspace/model/reviews.ts';

test('Очередь учитывает повторные сдачи и статусы разных студентов', () => {
  const members = [
    { userId: 1, firstName: 'Анна', lastName: 'Белова' },
    { userId: 2, firstName: 'Иван', lastName: 'Петров' },
  ];
  const task = { id: 8, title: 'Отчёт', courseName: 'Физика', state: 'published' };
  const submissions = [
    { userId: 1, attemptNumber: 2, state: 'submitted' },
    { userId: 1, attemptNumber: 1, state: 'returned' },
    { userId: 2, attemptNumber: 1, state: 'accepted' },
    { userId: 2, attemptNumber: 2, state: 'pending' },
  ];
  const works = latestWorks([{ task, submissions }], members);
  assert.equal(works.length, 2);
  assert.equal(filterWorks(works, 'анна БЕЛ', 'submitted')[0].submission, submissions[0]);
  assert.equal(filterWorks(works, 'физика', 'accepted')[0].submission, submissions[2]);
  assert.deepEqual(filterWorks(works, '', 'returned'), []);
});
