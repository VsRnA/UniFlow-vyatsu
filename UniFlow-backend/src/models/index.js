import { readdir } from 'fs/promises';
import path from 'path';
import Sequelize from 'sequelize';
import sequelize from '../../config/sequelize.js';
import config from '../../config/config.js';

const modelsDirectory = config.modelsDir;
const basename = 'index.js';
const db = {
  Sequelize,
  sequelize,
};

async function initDb() {
  const fileNames = (await readdir(modelsDirectory))
    .filter((file) => file.startsWith('.') === false && file !== basename && file.endsWith('.js'));
  const modelsInitFunctions = (await Promise.all(fileNames.map((fileName) => (
    import(path.resolve(modelsDirectory, fileName))
  )))).map((module) => module.default);
  const models = modelsInitFunctions.map((modelInit) => modelInit(sequelize, Sequelize));
  models.forEach((model) => {
    if (model.associate) {
      model.associate(sequelize.models);
    }
    db[model.name] = model;
  });

  return db;
}
export default await initDb();
