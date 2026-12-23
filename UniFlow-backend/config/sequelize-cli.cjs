require('dotenv').config();

const databaseConfig = {
  username: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DB,
  host: process.env.MYSQL_HOST,
  port: Number(process.env.MYSQL_PORT || 3306),
  dialect: 'mysql',
  dialectOptions: {
    allowPublicKeyRetrieval: true,
  },
  logging: false,
  migrationStorageTableName: 'schema_migrations',
};

module.exports = {
  development: databaseConfig,
  production: databaseConfig,
};
