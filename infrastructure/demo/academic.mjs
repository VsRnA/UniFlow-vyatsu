import pg from 'pg';
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import scheduleEntryKey from './services/scheduleEntryKey.js';

const { date, file, ids = {}, preflight, refresh, fixed } = JSON.parse(readFileSync(0, 'utf8'));
const { teacher, anna } = ids;
const { POSTGRES_USER: user, POSTGRES_PASSWORD: password, POSTGRES_DB: database } = process.env;
const db = new pg.Client({ host: 'postgres', user, password, database });
await db.connect();

// Table and column names come exclusively from the fixture below.
async function ensure(table, key, fields) {
  console.error(table, JSON.stringify(key));
  const where = Object.keys(key)
    .map((field, i) => field + '=$' + (i + 1))
    .join(' AND ');
  const found = await db.query('SELECT id FROM ' + table + ' WHERE ' + where, Object.values(key));
  if (found.rowCount) return found.rows[0].id;
  const record = { ...key, ...fields, created_at: new Date(), updated_at: new Date() };
  const columns = Object.keys(record);
  const result = await db.query(
    `INSERT INTO ${table} (${columns.join()}) VALUES (${columns.map((_, i) => '$' + (i + 1)).join()}) RETURNING id`,
    Object.values(record),
  );
  return result.rows[0].id;
}
const names = ['Базы данных', 'Английский язык', 'Алгоритмы'];
const titles = ['Лабораторная № 4', 'Эссе по английскому', 'Практическая № 6'];
const group_code = 'ИТ-21';
const at = (offset, hour = 23, minute = 59) =>
  new Date(Date.parse(date + 'T00:00:00+03:00') + ((offset * 24 + hour) * 60 + minute) * 60000);
try {
  await db.query('BEGIN');
  await db.query('SELECT pg_advisory_xact_lock(212121)');
  const previous = await db.query("SELECT date::text AS day FROM schedules WHERE source_id='demo-0'");
  if (previous.rowCount && previous.rows[0].day !== date && !refresh)
    throw Error('Для смены даты явно задайте DEMO_REFRESH=1');
  if (preflight) {
    await db.query('ROLLBACK');
  } else {
    await seed();
    await db.query('COMMIT');
  }
} finally {
  await db.end();
}

async function seed() {
  const localHour = Number(
    new Date().toLocaleString('en-GB', {
      timeZone: 'Europe/Kirov',
      hour: '2-digit',
      hourCycle: 'h23',
    }),
  );
  const hour = fixed ? 10 : Math.min(21, localHour);
  for (const [i, name] of names.entries()) {
    const course_id = await ensure(
      'course_offerings',
      { external_id: 'demo-' + i },
      { group_code, name, teacher_user_id: teacher },
    );
    const published = { course_id, created_by_user_id: teacher, published_at: at(-2) };
    await ensure(
      'course_announcements',
      { course_id, title: 'Материалы курса: ' + name },
      { ...published, body: 'Изучите материалы перед выполнением задания.' },
    );
    await ensure(
      'course_materials',
      { course_id, title: 'Введение: ' + name },
      {
        ...published,
        material_type: 'lecture',
        source_url: [
          'https://www.postgresql.org/docs/',
          'https://learnenglish.britishcouncil.org/',
          'https://algs4.cs.princeton.edu/',
        ][i],
      },
    );
    if (i === 0)
      await ensure(
        'course_materials',
        { course_id, title: 'Пример отчёта' },
        {
          ...published,
          material_type: 'lab',
          file_object_key: 'demo/materials/example.pdf',
          file_name: 'example.pdf',
          content_type: file.content_type,
          file_size: file.file_size,
        },
      );
    const task = {
      instructions: 'Подготовьте отчёт и приложите файл.',
      assignment_type: i === 0 ? 'lab' : 'other',
      created_by_user_id: teacher,
      state: 'published',
      allow_resubmission: true,
    };
    const assignment_id = await ensure(
      'assignments',
      { course_id, title: titles[i] },
      { ...task, due_at: at(i * 2) },
    );
    if (refresh)
      await db.query('UPDATE assignments SET due_at=$1,updated_at=now() WHERE id=$2', [
        at(i * 2),
        assignment_id,
      ]);
    await ensure('assignment_variants', { assignment_id, label: 'Вариант 1' }, { capacity: 5 });
    if (i === 0) {
      const old = await ensure(
        'assignments',
        { course_id, title: 'Лабораторная № 3' },
        { ...task, due_at: at(-1) },
      );
      await ensure(
        'submissions',
        { assignment_id: old, user_id: anna, attempt_number: 1 },
        {
          ...file,
          state: 'accepted',
          submitted_at: at(-2, 12),
        },
      );
      await ensure(
        'grade_records',
        { assignment_id: old, user_id: anna },
        { result_type: 'score', score: 8, comment: 'Хорошая работа', graded_by_user_id: teacher },
      );
    }
    const clock = (n) => (n === 24 ? '23:59:59' : String(n).padStart(2, '0') + ':00:00');
    const lesson = {
      group_code,
      date,
      starts_at: clock(hour + i),
      ends_at: clock(hour + i + 1),
      subject: name,
      teacher: 'Смирнова О. В.',
      room: ['304', '312', '201'][i],
      teacher_user_id: teacher,
    };
    const source_id = 'demo-' + i;
    if (refresh) {
      // Keep past sessions attached to their original lesson.
      await db.query(
        "UPDATE schedules SET source_id=source_id || '-archive-' || id WHERE source_id=$1 AND date<>$2",
        [source_id, date],
      );
    }
    await ensure('schedules', { source_id }, lesson);
    if (i === 2) {
      const {
        rows: [row],
      } = await db.query('SELECT starts_at,ends_at FROM schedules WHERE source_id=$1', [source_id]);
      const entry_key = scheduleEntryKey({
        groupCode: group_code,
        sourceId: source_id,
        date,
        startsAt: row.starts_at,
        endsAt: row.ends_at,
        subject: name,
      });
      await ensure(
        'schedule_room_overrides',
        { entry_key },
        {
          group_code,
          schedule_date: date,
          starts_at: row.starts_at,
          subject: name,
          room: '215',
          changed_by_user_id: teacher,
        },
      );
    }
  }
  const schedule_id = await ensure(
    'schedules',
    { source_id: 'demo-past' },
    {
      group_code,
      date: at(-1, 12).toISOString().slice(0, 10),
      starts_at: '10:10',
      ends_at: '11:40',
      subject: names[0],
      teacher_user_id: teacher,
      room: '304',
    },
  );
  const session_id = await ensure(
    'attendance_sessions',
    { schedule_id },
    {
      token_hash: randomBytes(32).toString('hex'),
      opened_by_user_id: teacher,
      opens_at: at(-1, 10, 10),
      closes_at: at(-1, 11, 40),
      state: 'closed',
    },
  );
  await ensure(
    'attendance_records',
    { session_id, user_id: anna },
    { state: 'present', changed_by_user_id: teacher },
  );
}
