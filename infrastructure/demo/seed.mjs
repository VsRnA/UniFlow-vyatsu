import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const people = [
  ['anna', 'Анна', 'Иванова', 'student', 'ИТ-21'],
  ['leader', 'Илья', 'Орлов', 'leader', 'ИТ-21'],
  ['teacher', 'Ольга', 'Смирнова', 'teacher', 'ИТ-21'],
  ['control', 'Ирина', 'Волкова', 'student', 'ИТ-22'],
].map(([key, firstName, lastName, role, group]) => ({
  key,
  firstName,
  lastName,
  role,
  group,
  email: key + '@demo.example.org',
  externalPersonId: 'demo-' + key,
}));
const env = process.env;
const date = env.DEMO_DATE || new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Kirov' });
if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(date).toISOString().slice(0, 10) !== date)
  throw Error('DEMO_DATE: YYYY-MM-DD');
if (
  env.COMPOSE_PROJECT_NAME !== 'uniflow-demo' ||
  env.DOCKER_HOST ||
  (env.COMPOSE_FILE && env.COMPOSE_FILE !== 'docker-compose.yml:infrastructure/demo/compose.yml')
) {
  throw Error('Требуется локальный COMPOSE_PROJECT_NAME=uniflow-demo с локальной конфигурацией Docker');
}
const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim();
if (!docker('context', 'inspect', '--format', '{{.Endpoints.docker.Host}}').startsWith('unix://'))
  throw Error('Нужен локальный Docker');
const run = (service, ...args) =>
  docker('compose', '-f', 'docker-compose.yml', 'exec', '-T', service, ...args);
for (const [service, checks] of Object.entries({
  app: {
    NODE_ENV: 'development',
    MYSQL_HOST: 'mysql',
    MYSQL_DB: 'uniflow_demo',
    TIMEWEB_ENDPOINT: 'http://127.0.0.1:14569',
    TIMEWEB_BUCKET_NAME: 'uniflow-demo',
  },
  'service-academic': { POSTGRES_HOST: 'postgres', POSTGRES_DB: 'academic_demo', CRON_ENABLE: 'false' },
  'service-university': { POSTGRES_HOST: 'postgres', POSTGRES_DB: 'university_demo' },
})) {
  for (const [key, value] of Object.entries(checks)) {
    if (run(service, 'printenv', key) !== value) throw Error(service + ' требует ' + key + '=' + value);
  }
}
function load(service, file, data) {
  console.log('Загрузка', service, date);
  const source = readFileSync(new URL(file, import.meta.url), 'utf8');
  return execFileSync(
    'docker',
    [
      'compose',
      '-f',
      'docker-compose.yml',
      'exec',
      '-T',
      service,
      'node',
      '--input-type=module',
      '-e',
      source,
    ],
    { input: JSON.stringify(data), encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'] },
  );
}
const refresh = env.DEMO_REFRESH === '1';
const fixed = Boolean(env.DEMO_DATE);
load('service-academic', 'academic.mjs', { date, refresh, preflight: true });
load('service-university', 'university.mjs', { people });
const { ids, codes } = JSON.parse(load('app', 'accounts.mjs', { people, reissue: env.DEMO_REISSUE }));
const file = JSON.parse(load('app', 'file.mjs', {}));
const portal = JSON.parse(load('service-academic', 'academic.mjs', { date, ids, file, refresh, fixed }));
load('app', 'portal.mjs', { date, ids, ...portal });
load('service-university', 'university.mjs', { ids });
console.log('Коды для первичной привязки на 24 часа', codes);
