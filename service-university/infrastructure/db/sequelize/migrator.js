import { Sequelize } from 'sequelize';
import { Umzug, SequelizeStorage } from 'umzug';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sequelizeConfig from './sequelize.config.js';

/* eslint-disable no-console, no-await-in-loop */
let sequelize;
try {
  const command = process.argv[2];
  const migrationsDir = process.argv[3] || 'migrations';
  if (!command) throw Error('First parameter <command> is required!');

  sequelize = new Sequelize(
    sequelizeConfig.database,
    sequelizeConfig.username,
    sequelizeConfig.password,
    {
      ...sequelizeConfig,
      logging: false,
    },
  );

  const umzug = new Umzug({
    migrations: {
      glob: `${migrationsDir}/*.js`,
      resolve: (params) => ({
        name: params.name,
        path: params.path,
        up: async ({ context }) => (await getModule(params))
          .default.up(context, Sequelize),
        down: async ({ context }) => (await getModule(params))
          .default.down(context, Sequelize),
      }),
    },
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize }),
  });
  console.log('###### DATABASE TOOL ####');
  console.log(`Source directory: ${migrationsDir}`);

  if (command === 'up') {
    await migrateUp(umzug);
  } else if (command === 'down') {
    await migrateDown(umzug);
  } else if (command === 'reset') {
    await migrateDown(umzug, true);
  } else if (command === 'create') {
    await migrateCreate(migrationsDir);
  } else if (command === 'model') {
    await modelCreate(migrationsDir);
  } else {
    throw Error(`Unknown command <${command}>!`);
  }
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  if (sequelize) await sequelize.close();
}

async function getModule(params) {
  return import(pathToFileURL(path.resolve(params.path)));
}

async function migrateUp(umzug) {
  console.log('--- APPLYING MIGRATIONS ---');
  const pending = await umzug.pending();
  if (pending.length) {
    console.log(`Need to apply ${pending.length} migration(s):`);
    let result;
    do {
      result = await umzug.up({ step: 1 });
      if (result.length) {
        console.log(` - ${result[0].name}`);
      } else break;
    } while (result.length);
  }
  console.log('--- DATABASE IS UP TO DATE ---');
}

async function migrateDown(umzug, all) {
  console.log('--- ROLLING BACK THE LAST MIGRATION ---');
  const result = await umzug.down(all ? { to: 0 } : { step: 1 });
  if (result.length) {
    result.forEach((migration) => console.log(` - ${migration.name}`));
  } else {
    console.log(' Database has no any applied migration.');
  }
  console.log('--- ROLLBACK DONE ---');
}

async function migrateCreate(folder) {
  const name = process.argv[4] || 'give_me_a_name';
  const filepath = path.join(folder, `${getDateString()}-${name}.js`);
  await mkdir(folder, { recursive: true });
  console.log('--- CREATE MIGRATION FILE ---');
  await writeFile(filepath, getMigrationTemplate());
  console.log(` - Migration template was created in ${filepath}`);
  console.log('--- DONE ---');
}

async function modelCreate(folder) {
  const name = process.argv[4] || 'give_me_a_name';
  const filepath = path.join(folder, `${name}.js`);
  await mkdir(folder, { recursive: true });
  console.log('--- CREATE MODEL FILE ---');
  await writeFile(filepath, getModelTemplate(name));
  console.log(` - Model template was created in ${filepath}`);
  console.log('--- DONE ---');
}

function getDateString() {
  const now = new Date();
  const [Y, M, D, h, m, s] = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
    String(now.getSeconds()).padStart(2, '0'),
  ];
  return `${Y}${M}${D}${h}${m}${s}`;
}

function getMigrationTemplate() {
  return `/** @type {Migration} */
export default {
  async up(queryInterface, Sequelize) {

  },
  async down(queryInterface, Sequelize) {

  },
};
`;
}

function getModelTemplate(name) {
  return `/** @type {ModelDefinition} */
export default ({ defineModel, defineAssociations, DataTypes }) => {
  defineModel('${name}', {
    id: {
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER,
    },
  });

  defineAssociations((models) => {

  });
};
`;
}
