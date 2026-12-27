import { randomBytes } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import pg from 'pg';
import scheduleEntryKey from './services/scheduleEntryKey.js';

const { date, daysOff, year, programs, disciplines, people, ids } = JSON.parse(readFileSync(0, 'utf8'));
const { POSTGRES_USER: user, POSTGRES_PASSWORD: password, POSTGRES_DB: database } = process.env;
const db = new pg.Client({ host: 'postgres', user, password, database });
const at = (day, time = '12:00:00') => new Date(Date.parse(date + 'T' + time + '+03:00') + day * 86400000);
const lessons = [];
const courses = [];

// All identifiers are fixed by the fixture. A pending run may already have committed this database.
async function ensure(table, key, values, createdAt, updatedAt = createdAt) {
  const where = Object.keys(key).map((field, i) => field + '=$' + (i + 1)).join(' AND ');
  const existing = await db.query('SELECT id FROM ' + table + ' WHERE ' + where, Object.values(key));
  if (existing.rowCount) return existing.rows[0].id;
  const row = { ...key, ...values, created_at: createdAt, updated_at: updatedAt };
  const columns = Object.keys(row);
  const params = columns.map((_, i) => '$' + (i + 1));
  const result = await db.query(
    'INSERT INTO ' + table + ' (' + columns.join() + ') VALUES (' + params.join() + ') RETURNING id',
    Object.values(row),
  );
  return result.rows[0].id;
}

async function coursework(course, students, position) {
  const { courseId: course_id, teacherId: created_by_user_id, index } = course;
  const { topics, url, teacher, subject } = disciplines[index];
  const file_size = statSync('/fixtures/reports/' + index + '.txt').size;
  const author = { course_id, created_by_user_id };
  let firstMaterial;
  for (const [i, topic] of topics.entries()) {
    const day = [-66, -51, -36, -20, -8, -3][i];
    const published_at = at(day);
    const material = await ensure('course_materials', { course_id, title: topic }, {
      ...author, published_at, material_type: ['lecture', 'lab', 'assessment'][i % 3],
      description: 'Раздел «' + topic + '». Подготовьте пример и ответы на вопросы для защиты.',
      file_name: index === 0 ? ['design.pdf', 'normalization.pdf', 'sql.pdf'][i] : null,
      file_size: index === 0 ? [76454, 75485, 75427][i] : null,
      source_url: index === 0 && i < 3 ? ['/study/design.pdf', '/study/normalization.pdf', '/study/sql.pdf'][i] : url,
      linked_material_id: i === 5 ? firstMaterial : null,
    }, published_at);
    if (!i) firstMaterial = material;
    if (i % 2) {
      await ensure('course_announcements', { course_id, title: 'Практикум · ' + topic }, {
        ...author, published_at, body: 'В материалах курса доступен раздел «' + topic + '». На занятии разберём примеры из отчётов.',
      }, published_at);
    }
    const due = [-55, -40, -26, -12, -3, 0][i] + position;
    const lab = i % 2 === 1;
    const title = (lab ? 'Лабораторная' : 'Практическая') + ' № ' + (Math.floor(i / 2) + 1) + ' · ' + topic;
    const assignment_id = await ensure('assignments', { course_id, title }, {
      ...author, assignment_type: lab ? 'lab' : 'other', state: 'published', allow_resubmission: true,
      due_at: at(due, '23:59:00'),
      instructions: 'Разберите тему «' + topic + '» на примере из курса «' + subject + '». Приведите исходные данные, ход работы и выводы. Приложите отчёт.',
      details: { topic, teacher: teacher.name, maximum: i === 1 ? undefined : 10,
        criteria: i === 1 ? 'Для зачёта нужен воспроизводимый пример.' : 'Решение — 6 баллов, проверка — 2, выводы — 2.',
        materials: [{ title: 'Шаблон отчёта', url: '/assignments/report.docx', size: 4051 }] },
    }, published_at);
    const variants = [];
    if (lab) {
      for (const label of ['Вариант 1 · Библиотека', 'Вариант 2 · Деканат', 'Вариант 3 · Приёмная комиссия']) {
        variants.push(await ensure('assignment_variants', { assignment_id, label }, { capacity: 2 }, published_at));
      }
    }
    for (const [j, user_id] of students.entries()) {
      const mode = (j + position) % 4;
      if (lab && (i < 5 || mode < 2)) {
        await ensure('variant_selections', { assignment_id, user_id }, {
          variant_id: variants[i === 5 ? 0 : j % 3], assigned_by_user_id: user_id,
        }, at(day + 1));
      }
      if (i === 5 || (i === 4 && mode === 0)) continue;
      const state = i === 4 ? ['','submitted','returned','accepted'][mode] : 'accepted';
      const submitted = i === 4 ? -4 : due - 2;
      const reviewed = submitted + 1;
      const attempts = i === 3 && mode === 2 ? 2 : 1;
      for (let attempt_number = 1; attempt_number <= attempts; attempt_number++) {
        const status = attempt_number < attempts ? 'returned' : state;
        const offset = attempt_number < attempts ? -3 : 0;
        const submitted_at = at(submitted + offset);
        const reviewed_at = status === 'submitted' ? null : at(reviewed + offset);
        await ensure('submissions', { assignment_id, user_id, attempt_number }, {
          object_key: 'fixtures/favt3/' + index + '/' + assignment_id + '-' + user_id + '-' + attempt_number + '.txt',
          file_name: 'Отчёт-' + (i + 1) + '.txt', content_type: 'text/plain', file_size,
          state: status, submitted_at, reviewed_at, comment: attempt_number === 2 ? 'Добавлены выводы.' : topic + '. Отчёт и контрольный пример.',
          feedback: reviewed_at ? (status === 'returned' ? 'Поясните результат контрольного примера.' : 'Пример проверен, работа принята.') : null,
          revision_due_at: status === 'returned' ? at(reviewed + offset + 7) : null,
        }, submitted_at, reviewed_at ?? submitted_at);
      }
      if (state !== 'accepted') continue;
      const score = 6 + (j + i + index) % 5;
      const result = i === 1 ? { result_type: 'pass_fail', outcome: 'passed' } : { result_type: 'score', score };
      const gradeId = await ensure('grade_records', { assignment_id, user_id }, {
        ...result, comment: 'Зачтено. На защите обсудим тему «' + topic + '».', graded_by_user_id: created_by_user_id,
      }, at(reviewed));
      course.grades.push({ gradeId, userId: user_id, assignmentId: assignment_id, title, reviewed, i });
    }
  }
}

const slots = [['08:20:00','09:50:00'], ['10:10:00','11:40:00'], ['12:00:00','13:30:00']];
async function timetable(group, groupCourses, students, groupIndex) {
  // Previous term results link to the same continuing subjects in the grade book.
  const previousEnd = date.slice(5, 7) >= '02' && date.slice(5, 7) < '09' ? year + 1 + '-01-25' : year + '-06-25';
  for (const [i, course] of groupCourses.entries()) {
    const { subject, teacher } = disciplines[course.index];
    const examDate = new Date(Date.parse(previousEnd) - (9 - 3 * i) * 86400000);
    const externalId = course.externalId + '-final';
    const lesson = {
      externalId, assignmentExternalId: course.externalId, groupExternalId: group, date: examDate.toISOString().slice(0, 10),
      subject, startsAt: '10:10:00', endsAt: '11:40:00', lessonType: 'Экзамен',
      room: 'Корпус 1 · ауд. ' + (301 + course.index), teacher: teacher.name,
    };
    lessons.push(lesson);
    course.examDate = lesson.date;
    await ensure('schedules', { source_id: externalId }, {
      group_code: group, date: lesson.date, starts_at: lesson.startsAt, ends_at: lesson.endsAt,
      subject, teacher: teacher.name, teacher_user_id: course.teacherId, lesson_type: lesson.lessonType, room: lesson.room,
    }, examDate);
  }
  let sequence = 0;
  let futureDay = 0;
  let roomChanged = false;
  for (let day = -70; day <= 21; day++) {
    const current = at(day);
    if (groupCourses.some(c => c.examDate === current.toISOString().slice(0, 10))) continue;
    if ((day !== 0 && current.getUTCDay() === 6) || daysOff.some(item => item.day === day)) continue;
    if (day > 0) futureDay++;
    for (const [slot, [startsAt, endsAt]] of slots.entries()) {
      // The order of the four subjects rotates by two between adjacent groups.
      const position = sequence++ % groupCourses.length;
      const { index, teacherId, externalId: assignmentExternalId } = groupCourses[position];
      const { subject, teacher } = disciplines[index];
      const externalId = 'favt3-' + group + '-' + day + '-' + slot;
      let lessonType = ['Лекция', 'Практика', 'Лабораторная'][(sequence + position) % 3];
      if (futureDay >= 2 && futureDay <= 5 && slot === 0) lessonType = 'Консультация';
      if (futureDay >= 6 && futureDay <= 9 && slot === 0) lessonType = 'Экзамен';
      if (day < 0 && day >= -7 && current.getUTCDay() === 5 && slot === 0) lessonType = 'Зачёт';
      const lesson = {
        externalId, assignmentExternalId, groupExternalId: group, date: current.toISOString().slice(0, 10),
        subject, startsAt, endsAt, lessonType, room: 'Корпус 1 · ауд. ' + (301 + index),
        teacher: teacher.lastName + ' ' + teacher.firstName[0] + '. ' + teacher.middleName[0] + '.',
      };
      lessons.push(lesson);
      const schedule_id = await ensure('schedules', { source_id: externalId }, {
        group_code: group, date: lesson.date, starts_at: startsAt, ends_at: endsAt, lesson_type: lessonType,
        subject, teacher: lesson.teacher, room: lesson.room, teacher_user_id: teacherId,
      }, at(-75));
      if (!roomChanged && day >= 0 && slot === 1) {
        roomChanged = true;
        const entry_key = scheduleEntryKey({ ...lesson, groupCode: group, sourceId: externalId });
        await ensure('schedule_room_overrides', { entry_key }, {
          group_code: group, schedule_date: lesson.date, starts_at: startsAt, subject,
          room: 'Корпус 1 · ауд. ' + (401 + groupIndex), changed_by_user_id: teacherId,
        }, at(-1));
      }
      if (day >= 0) continue;
      const opens_at = at(day, startsAt);
      const closes_at = at(day, endsAt);
      const session_id = await ensure('attendance_sessions', { schedule_id }, {
        token_hash: randomBytes(32).toString('hex'), opened_by_user_id: teacherId, opens_at, closes_at, state: 'closed',
      }, opens_at, closes_at);
      for (const [j, user_id] of students.entries()) {
        const state = (sequence + j * 3) % (7 + j) === 0 ? 'absent' : 'present';
        const record = { state, changed_by_user_id: teacherId };
        await ensure('attendance_records', { session_id, user_id }, record, closes_at);
        await ensure('attendance_changes', { session_id, user_id }, { ...record, reason: 'Перекличка на занятии' }, closes_at);
      }
    }
  }
}

await db.connect();
try {
  await db.query('BEGIN');
  await db.query('SELECT pg_advisory_xact_lock(212121)');
  for (const { subject, questions } of disciplines) {
    for (const [i, { prompt }] of questions.entries()) {
      await db.query('INSERT INTO exam_questions(subject, position, prompt) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING',
        [subject, i + 4, prompt]);
    }
  }
  for (const [groupIndex, { group, subjects, semester }] of programs.entries()) {
    const students = people.filter(p => p.group === group && p.role !== 'teacher').map(p => ids[p.key]);
    const groupCourses = [];
    for (const [position, index] of subjects.entries()) {
      const { subject, teacher } = disciplines[index];
      const teacherId = ids[teacher.key];
      const externalId = 'favt3-' + group + '-' + index;
      const courseId = await ensure('course_offerings', { external_id: externalId }, {
        name: subject, group_code: group, teacher_user_id: teacherId, term_code: year + '-' + semester, display_order: position + 1,
      }, at(-75));
      const course = { courseId, group, index, teacherId, externalId, grades: [] };
      await coursework(course, students, position);
      groupCourses.push(course);
    }
    courses.push(...groupCourses);
    await timetable(group, groupCourses, students, groupIndex);
  }
  await db.query('COMMIT');
  console.log(JSON.stringify({ courses, lessons }));
} finally {
  await db.end();
}
