import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { cohort, directory, demoDaysOff } from './favt.mjs';

const env = process.env;
const standard = '/state/favt-v3';
const extra = '/state/favt-extra-v3';
const addDemo = process.argv.includes('--add-demo');
const isolated = existsSync(extra) || existsSync(extra + '.pending')
  || (addDemo && !existsSync(standard) && !existsSync(standard + '.pending'));
const state = isolated ? extra : standard;
const pending = state + '.pending';
const saved = [state, pending].find(path => existsSync(path));
const date = saved ? readFileSync(saved, 'utf8') : new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Kirov' });
const data = cohort(date, isolated);
const { programs, groups, people } = data;

function saveCodes(codes) {
  const path = '/state/codes.json';
  if (!existsSync(state) && existsSync(path) && !existsSync(path + '.previous')) {
    renameSync(path, path + '.previous');
  }
  writeFileSync(path + '.tmp', JSON.stringify(directory(data, codes), null, 2) + '\n', { mode: 0o600 });
  renameSync(path + '.tmp', path);
}

const fixSchedule = process.argv.includes('--fix-schedule');
const check = process.argv.includes('--check');
const renew = process.argv.includes('--renew');
if (env.SEED_TEST_DATA !== 'true') {
  console.log('Загрузка отключена, SEED_TEST_DATA не равен true');
  process.exit(addDemo || check || renew || fixSchedule ? 1 : 0);
}
if (existsSync(state) && !check && !renew && !fixSchedule) {
  if (!existsSync('/state/codes.json')) throw Error('Файл кодов отсутствует. Для перевыпуска используйте --renew');
  console.log('Загрузка уже завершена, коды в /state/codes.json');
  process.exit(0);
}
const mysql = createRequire('/app/package.json')('mysql2/promise');
const pg = createRequire('/university/package.json')('pg');
function connection(service) {
  return {
    POSTGRES_HOST: 'postgres', POSTGRES_PORT: '5432',
    POSTGRES_DB: env[service + '_POSTGRES_DB'],
    POSTGRES_USER: env[service + '_POSTGRES_USER'],
    POSTGRES_PASSWORD: env[service + '_POSTGRES_PASSWORD'],
  };
}
async function query(service, sql, values) {
  const config = connection(service);
  const db = new pg.Client({
    host: 'postgres', database: config.POSTGRES_DB,
    user: config.POSTGRES_USER, password: config.POSTGRES_PASSWORD,
  });
  await db.connect();
  try {
    return await db.query(sql, values);
  } finally {
    await db.end();
  }
}
function load(file, data, service) {
  const source = readFileSync(new URL(file + '.mjs', import.meta.url), 'utf8');
  return execFileSync('node', ['--input-type=module', '-e', source], {
    cwd: service ? '/university' : '/app',
    env: service ? { ...env, ...connection(service) } : env,
    input: JSON.stringify(data), encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'],
  });
}

async function inspectTables() {
  const counts = {};
  const db = await mysql.createConnection({
    host: 'mysql', user: env.MYSQL_USER, password: env.MYSQL_PASSWORD, database: env.MYSQL_DB,
  });
  try {
    const [tables] = await db.query('SHOW TABLES');
    for (const table of tables.map(row => Object.values(row)[0])) {
      if (table === 'schema_migrations') continue;
      const [rows] = await db.query('SELECT 1 FROM ?? LIMIT 1', [table]);
      counts[table] = rows.length;
    }
  } finally {
    await db.end();
  }
  for (const service of ['ACADEMIC', 'UNIVERSITY', 'INTEGRATION']) {
    const { rows } = await query(service, `
      SELECT tablename, quote_ident(tablename) AS identifier FROM pg_tables
      WHERE schemaname='public' AND tablename NOT IN ('SequelizeMeta', 'migrations')`);
    for (const { tablename, identifier } of rows) {
      const filter = tablename === 'announcements' && !check ? ' WHERE created_by_user_id IS NOT NULL' : '';
      counts[tablename] = (await query(service, 'SELECT 1 FROM public.' + identifier + filter + ' LIMIT 1')).rowCount;
    }
  }
  return counts;
}

async function checkConflicts(groups) {
  const emails = people.map(person => person.email);
  const personIds = people.map(person => person.externalPersonId);
  const membershipIds = people.flatMap(p => p.groups.map((_, i) => p.externalPersonId + (i ? '-' + i : '')));
  const db = await mysql.createConnection({
    host: 'mysql', user: env.MYSQL_USER, password: env.MYSQL_PASSWORD, database: env.MYSQL_DB,
  });
  try {
    const [conflicts] = await db.query(`
      SELECT 'users' AS name FROM users WHERE email IN (?)
      UNION SELECT 'study_groups' FROM study_groups WHERE code IN (?)
      UNION SELECT 'university_group_mappings' FROM university_group_mappings
        WHERE source_id='vyatsu' AND external_group_id IN (?)
      UNION SELECT 'university_enrollments' FROM university_enrollments
        WHERE source_id='vyatsu' AND (external_person_id IN (?) OR external_membership_id IN (?) OR external_group_id IN (?))
      UNION SELECT 'university_identity_claims' FROM university_identity_claims
        WHERE source_id='vyatsu' AND (external_person_id IN (?) OR email IN (?))
      UNION SELECT 'external_identities' FROM external_identities
        WHERE (university_source_id='vyatsu' AND university_person_external_id IN (?))
           OR (provider='demo' AND application_id='local' AND external_user_id IN (?))`,
    [emails, groups, groups, personIds, membershipIds, groups, personIds, emails, personIds, people.map(p => p.key)]);
    if (conflicts.length) throw Error('Совпадение с тестовыми данными в ' + conflicts.map(row => row.name).join(', '));
  } finally {
    await db.end();
  }
  const university = await query('UNIVERSITY', `
    SELECT 1 FROM university_people WHERE source_id='vyatsu'
      AND (external_person_id=ANY($1) OR lower(email)=ANY($2))
    UNION ALL SELECT 1 FROM university_catalog_records WHERE source_id='vyatsu'
      AND (external_id LIKE 'favt3-%' OR external_id=ANY($3) OR (dataset='groups' AND code=ANY($3)))
    LIMIT 1`, [personIds, emails, groups]);
  if (university.rowCount) throw Error('Совпадение с тестовыми данными в каталоге университета');
  const academic = await query('ACADEMIC', `
    SELECT 1 FROM schedules WHERE group_code=ANY($1) OR source_id LIKE 'favt3-%'
    UNION ALL SELECT 1 FROM course_offerings WHERE group_code=ANY($1) OR external_id LIKE 'favt3-%'
    LIMIT 1`, [groups]);
  if (academic.rowCount) throw Error('Совпадение с тестовыми занятиями или курсами');
}

if (fixSchedule) {
  if (!existsSync(state)) throw Error('Нет завершённой загрузки ФАВТ');
  // Restrict both stores to generated slots for this cohort and seed date.
  for (const { day, date: holiday } of demoDaysOff(date)) {
    const ids = groups.flatMap(group => [0, 1, 2].map(slot => `favt3-${group}-${day}-${slot}`));
    const { rows } = await query('ACADEMIC', `
      SELECT source_id FROM schedules s WHERE source_id=ANY($1) AND date=$2
      AND EXISTS (SELECT 1 FROM attendance_sessions WHERE schedule_id=s.id)`, [ids, holiday]);
    const unused = ids.filter(id => !rows.some(row => row.source_id === id));
    const removed = await query('ACADEMIC', `
      DELETE FROM schedules s WHERE source_id=ANY($1) AND date=$2 AND group_code=ANY($3)
      AND NOT EXISTS (SELECT 1 FROM attendance_sessions WHERE schedule_id=s.id)
      RETURNING source_id`, [unused, holiday, groups]);
    await query('UNIVERSITY', `
      UPDATE university_catalog_records SET status='cancelled', updated_at=now(),
        data=jsonb_set(data,'{status}','"cancelled"'::jsonb)
      WHERE dataset='schedule' AND source_id='vyatsu' AND source_version='demo-v1'
        AND external_id=ANY($1) AND data->>'date'=$2 AND status='active'`, [unused, holiday]);
    console.log(holiday, 'Удалено демопар', removed.rowCount, 'Сохранено с перекличкой', rows.length);
  }
  process.exit(0);
}

if (check) {
  const tables = await inspectTables();
  const empty = Object.keys(tables).filter(name => name !== 'revoked_sessions' && !tables[name]);
  console.log('Проверено таблиц', Object.keys(tables).length, 'Пустые', empty);
  if (empty.length || !existsSync(state)) process.exit(1);
  const savedCodes = JSON.parse(readFileSync('/state/codes.json', 'utf8'));
  const accounts = [...savedCodes.groups.flatMap(group => group.students), ...savedCodes.teachers];
  const codes = Object.fromEntries(accounts.map(account => [account.email, account.code]));
  const issued = Object.values(codes).filter(code => code !== null);
  if (new Set(issued).size !== issued.length || issued.some(code => !/^[0-9]{6}$/.test(code))
    || JSON.stringify(savedCodes) !== JSON.stringify(directory(data, codes))) {
    throw Error('Неверная структура или повторяющиеся коды в codes.json');
  }
  load('accounts', { people, check: true, codes });
  const { rows } = await query('ACADEMIC', `
    SELECT c.group_code, count(DISTINCT c.id) AS courses,
      count(DISTINCT g.user_id) AS students
    FROM course_offerings c JOIN assignments a ON a.course_id=c.id
    JOIN grade_records g ON g.assignment_id=a.id
    WHERE c.group_code=ANY($1) AND c.external_id LIKE 'favt3-%' GROUP BY c.group_code`, [groups]);
  for (const program of programs) {
    const row = rows.find(r => r.group_code === program.group);
    if (!row || Number(row.courses) !== program.subjects.length || Number(row.students) !== 4) {
      throw Error('Неполная история оценок группы ' + program.group);
    }
  }
  console.log('Проверено профилей и ролей', people.length);
  process.exit(0);
}

if (renew) {
  if (!existsSync(state)) throw Error('Нет завершённой загрузки ФАВТ');
  const { codes } = JSON.parse(load('accounts', { people, groups, renew: true }));
  saveCodes(codes);
  process.exit(0);
}
if (!existsSync(pending)) {
  const tables = await inspectTables();
  const reference = ['user_roles', 'notification_categories', 'faq_articles', 'support_categories', 'exam_questions'];
  const occupied = Object.keys(tables).filter(name => !reference.includes(name) && tables[name]);
  if (occupied.length && !isolated) {
    console.log('Загрузка пропущена, есть данные в таблицах', occupied);
    console.log('На тестовом стенде для добавления отдельных демогрупп используйте --add-demo');
    process.exit(0);
  }
  if (isolated) await checkConflicts(groups);
  writeFileSync(pending, date, { flag: 'wx' });
}
const { ids, codes } = JSON.parse(load('accounts', { people, groups, programs }));
const portal = JSON.parse(load('semester', { ...data, ids, daysOff: demoDaysOff(date) }, 'ACADEMIC'));
load('catalog', { ...data, ids, isolated, lessons: portal.lessons }, 'UNIVERSITY');
load('campus', { ...data, ids, courses: portal.courses });
await query('INTEGRATION', `
  INSERT INTO integration_imports
    (id,client_id,dataset,idempotency_key,request_hash,source_version,status,
     received_count,accepted_count,rejected_count,result,created_at,updated_at)
  VALUES(gen_random_uuid(),'favt3-demo','programs','favt-v3',$1,'demo-v1','completed',$2,$2,0,'{}',now(),now())
  ON CONFLICT DO NOTHING`, [createHash('sha256').update(JSON.stringify(programs)).digest('hex'), programs.length]);
await query('INTEGRATION', `
  INSERT INTO integration_exports
    (id,client_id,request_id,group_code,from_date,to_date,page,page_size,matched_count,unmapped_count,created_at,updated_at)
  SELECT gen_random_uuid(),'favt3-demo','favt-v3',$1,$2::date-1,$2::date,1,50,1,0,now(),now()
  WHERE NOT EXISTS (SELECT FROM integration_exports WHERE client_id='favt3-demo' AND request_id='favt-v3')`,
  [groups[0], date]);
saveCodes(codes);
renameSync(pending, state);
console.log('Данные ФАВТ загружены', date);
