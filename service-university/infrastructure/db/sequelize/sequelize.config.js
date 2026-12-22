import cfg from '#lib/config.js';

export default {
  username: cfg.POSTGRES_USER,
  password: cfg.POSTGRES_PASSWORD,
  database: cfg.POSTGRES_DB,
  host: cfg.POSTGRES_HOST,
  port: cfg.POSTGRES_PORT,
  dialect: 'postgres',
};
