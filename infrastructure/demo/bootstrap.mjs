import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

const env = process.env;
const previous = '/state/favt-v1';
const state = '/state/favt-v2';
const upgrade = existsSync(previous) && !existsSync(state);
const check = process.argv.includes('--check');
const renew = process.argv.includes('--renew');
if (env.SEED_TEST_DATA !== 'true' || (existsSync(state) && !check && !renew)) {
  console.log('Загрузка отключена или уже завершена');
  process.exit(0);
}
const mysql = createRequire('/app/package.json')('mysql2/promise');
const pg = createRequire('/university/package.json')('pg');
const programs = [
  ['09.03.01', 'Информатика и вычислительная техника', 'ИВТб-2301-01'],
  ['09.03.04', 'Программная инженерия', 'ПИб-2301-01'],
  ['10.03.01', 'Информационная безопасность', 'ИБб-2301-01'],
  ['11.03.02', 'Инфокоммуникационные технологии и системы связи', 'ИТСб-2301-01'],
  ['10.05.02', 'Информационная безопасность телекоммуникационных систем', 'ИБТСс-2301-01'],
];
const disciplines = ['Базы данных', 'Компьютерные сети', 'Алгоритмы и структуры данных'];
const people = [
  ['anna', 'Анна', 'Иванова', 'student', 0],
  ['leader', 'Илья', 'Орлов', 'leader', 0],
  ['teacher', 'Ольга', 'Смирнова', 'teacher', 0],
  ['control', 'Ирина', 'Волкова', 'student', 1],
  ['pavel', 'Павел', 'Крылов', 'leader', 2],
  ['daria', 'Дарья', 'Белова', 'leader', 1],
  ['sergey', 'Сергей', 'Морозов', 'teacher', 1],
  ['elena', 'Елена', 'Лебедева', 'teacher', 2],
  ['vera', 'Вера', 'Соколова', 'student', 3],
  ['oleg', 'Олег', 'Мельников', 'student', 4],
  ['maria', 'Мария', 'Кузнецова', 'student', 0],
  ['nikita', 'Никита', 'Зайцев', 'student', 0],
].map(([key, firstName, lastName, role, index]) => ({
  key, firstName, lastName, role, group: programs[index][2],
  email: key + '@demo.example.org', externalPersonId: 'demo-' + key,
}));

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
      counts[tablename] = (await query(service, 'SELECT 1 FROM public.' + identifier + ' LIMIT 1')).rowCount;
    }
  }
  return counts;
}

if (check) {
  const tables = await inspectTables();
  const empty = Object.keys(tables).filter(name => !tables[name]);
  console.log('Проверено таблиц', Object.keys(tables).length, 'Пустые', empty);
  if (empty.length || !existsSync(state)) process.exit(1);
  load('accounts', { people, check: true });
  console.log('Проверено профилей и ролей', people.length);
  process.exit(0);
}
const groups = programs.map(([, , group]) => group);
if (renew) {
  if (!existsSync(state)) throw Error('Нет завершённой загрузки ФАВТ');
  const { codes } = JSON.parse(load('accounts', { people, groups, renew: true }));
  writeFileSync('/state/codes.json', JSON.stringify(codes, null, 2), { mode: 0o600 });
  process.exit(0);
}
if (upgrade) {
  const date = readFileSync(previous, 'utf8');
  const additions = people.filter(({ key }) => ['pavel', 'daria', 'sergey', 'elena'].includes(key));
  const { ids, codes } = JSON.parse(load('accounts', { people: additions, groups, upgrade }));
  load('academic', { ids, groups, date, upgrade }, 'ACADEMIC');
  load('catalog', { programs, people: additions, date, upgrade }, 'UNIVERSITY');
  const existing = JSON.parse(readFileSync('/state/codes.json', 'utf8'));
  writeFileSync('/state/codes.json.tmp', JSON.stringify({ ...existing, ...codes }, null, 2), { mode: 0o600 });
  renameSync('/state/codes.json.tmp', '/state/codes.json');
  renameSync(previous, state);
  console.log('Обновлены роли ФАВТ, добавлены три профиля');
  process.exit(0);
}
const pending = state + '.pending';
if (!existsSync(pending)) {
  const tables = await inspectTables();
  const occupied = Object.keys(tables).filter(name => name !== 'user_roles' && tables[name]);
  if (occupied.length) {
    console.log('Загрузка пропущена, есть данные в таблицах', occupied);
    process.exit(0);
  }
  writeFileSync(pending, new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Kirov' }), { flag: 'wx' });
}
const date = readFileSync(pending, 'utf8');
const { ids, codes } = JSON.parse(load('accounts', { people, groups }));

load('university', { ids }, 'UNIVERSITY');
const file = {
  object_key: 'fixtures/favt-lab-3.txt', file_name: 'favt-lab-3.txt',
  content_type: 'text/plain', file_size: readFileSync('/fixtures/favt-lab-3.txt').length,
};
const portal = JSON.parse(load('academic', { ids, date, groups, file, fixed: true, disciplines }, 'ACADEMIC'));
load('catalog', { programs, people, date, disciplines, lessons: portal.lessons }, 'UNIVERSITY');
load('portal', { date, ids, groups, ...portal });
await query('INTEGRATION', `
  INSERT INTO integration_imports
    (id,client_id,dataset,idempotency_key,request_hash,source_version,status,
     received_count,accepted_count,rejected_count,result,created_at,updated_at)
  VALUES(gen_random_uuid(),'demo-favt','programs','favt-v1',$1,'demo-v1','completed',$2,$2,0,'{}',now(),now())
  ON CONFLICT DO NOTHING`, [createHash('sha256').update(JSON.stringify(programs)).digest('hex'), programs.length]);
await query('INTEGRATION', `
  INSERT INTO integration_exports
    (id,client_id,request_id,group_code,from_date,to_date,page,page_size,matched_count,unmapped_count,created_at,updated_at)
  SELECT gen_random_uuid(),'demo-favt','favt-v1',$1,$2::date-1,$2::date,1,50,1,0,now(),now()
  WHERE NOT EXISTS (SELECT FROM integration_exports WHERE client_id='demo-favt' AND request_id='favt-v1')`,
  [groups[0], date]);
writeFileSync('/state/codes.json', JSON.stringify(codes, null, 2), { mode: 0o600 });
renameSync(pending, state);
console.log('Данные ФАВТ загружены', date);
