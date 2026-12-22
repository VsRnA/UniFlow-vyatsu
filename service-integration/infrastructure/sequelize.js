import { Sequelize, DataTypes, Op } from 'sequelize';
import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sequelizeConfig from './db/sequelize/sequelize.config.js';

export { Op, QueryTypes } from 'sequelize';

export const sequelize = new Sequelize(
  sequelizeConfig.database,
  sequelizeConfig.username,
  sequelizeConfig.password,
  {
    ...sequelizeConfig,
    logging: false,
    pool: {
      max: 5,
      min: 2,
      acquire: 60000,
      idle: 10000,
    },
  },
);

const modelsDirectory = fileURLToPath(new URL('./db/sequelize/models/', import.meta.url));
const modelFiles = (await readdir(modelsDirectory).catch((error) => {
  if (error.code === 'ENOENT') return [];
  throw error;
})).filter((file) => file.endsWith('.js'));
const modelModules = await Promise.all(modelFiles.map((file) => (
  import(new URL(`./db/sequelize/models/${file}`, import.meta.url))
)));
const associationFns = [];
const applyAssociations = () => associationFns.forEach((fn) => fn(sequelize.models));
const defineAssociations = (fn) => associationFns.push(fn);
const defineModel = (...args) => sequelize.define(...args);
modelModules.forEach((modelModule) => {
  modelModule.default({
    defineModel,
    defineAssociations,
    DataTypes,
  });
});
applyAssociations();

export async function connectDatabase() {
  try {
    await sequelize.authenticate();
  } catch (err) {
    err.message = `Database connection error: ${err.message}`;
    throw err;
  }
}

export function closeDatabase() {
  return sequelize.close();
}

export async function plainify(object) {
  const model = await object;
  if (model === null) return null;
  const toPlain = (value) => (value && value.toJSON()) || value;
  return Array.isArray(model)
    ? model.map((m) => toPlain(m))
    : toPlain(model);
}

function parseIncludes(include) {
  return include.map((modelSet) => {
    if (Array.isArray(modelSet)) {
      return {
        model: sequelize.models[modelSet[0]],
        attributes: modelSet[1],
      };
    }
    return {
      model: sequelize.models[modelSet],
    };
  });
}

/** make options for sequelize query */
export function makeQueryOptions(repositoryOptions = {}) {
  const sequelizeOptions = {};

  if (repositoryOptions.transaction) sequelizeOptions.transaction = repositoryOptions.transaction;
  if (repositoryOptions.lock) sequelizeOptions.lock = repositoryOptions.lock;
  if (repositoryOptions.attributes) sequelizeOptions.attributes = repositoryOptions.attributes;
  if (repositoryOptions.include) {
    sequelizeOptions.include = parseIncludes(repositoryOptions.include);
  }
  if (repositoryOptions.updateOnDuplicate) {
    sequelizeOptions.updateOnDuplicate = repositoryOptions.updateOnDuplicate;
  }

  return sequelizeOptions;
}

/**
 * make page options for sequelize query
 * @param { object } query
 * @param { number } query.page
 * @param { number } query.limit
 * @returns {{limit: number, offset: number}}
 */
export function makePageOptions(query) {
  const pageOptions = {};
  if (query.page !== undefined && query.limit !== undefined) {
    pageOptions.limit = query.limit;
    pageOptions.offset = query.limit * query.page;
  }

  return pageOptions;
}

/** make metadata query */
const operatorsMap = {
  $in: Op.in,
  $notIn: Op.notIn,
  $is: Op.is,
  $ne: Op.ne,
  $or: Op.or,
  $gt: Op.gt,
  $lt: Op.lt,
  $gte: Op.gte,
  $lte: Op.lte,
  $iLike: Op.iLike,
  $like: Op.like,
};
export function metadataQuery(metadata) {
  const replaceOperators = (obj) => Object.entries(obj).reduce((res, [key, value]) => {
    // eslint-disable-next-line no-nested-ternary
    res[operatorsMap[key] || key] = (value && typeof value === 'object')
      ? (Array.isArray(value))
        ? value.map((v) => ((v && typeof v === 'object' && !Array.isArray(v)) ? replaceOperators(v) : v))
        : replaceOperators(value)
      : value;
    return res;
  }, {});
  return replaceOperators(metadata);
}

export const { queryGenerator } = sequelize.getQueryInterface();

/** @type {Models} */
export default sequelize.models;
