import Joi from 'joi';
import dotenv from 'dotenv';

dotenv.config();

const envVarsSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production')
    .default('development'),
  PORT: Joi.number().port().default(3001),
  JWT_SECRET: Joi.string().required()
    .description('JWT Secret required to sign'),
  SERVICE_USER_CONTEXT_SECRET: Joi.string().min(32).required(),
  INTEGRATION_SERVICE_CONTEXT_SECRET: Joi.string().min(32).required(),
  MYSQL_HOST: Joi.string().required()
    .description('MySQL host url'),
  MYSQL_PORT: Joi.number().default(3306),
  MYSQL_USER: Joi.string().required(),
  MYSQL_PASSWORD: Joi.string().required(),
  MYSQL_DB: Joi.string().required(),
  NATS_HOST: Joi.string().allow('').default(''),
  NATS_PORT: Joi.number().port().default(4222),
  NATS_TOKEN: Joi.string().allow('').default(''),
  NATS_QUEUE_NAME: Joi.string().default('uniflow_backend'),
  MODELS_DIR: Joi.string().default('src/models'),
  TIMEWEB_ACCESS_KEY_ID: Joi.string().allow(''),
  TIMEWEB_SECRET_ACCESS_KEY: Joi.string().allow(''),
  TIMEWEB_BUCKET_NAME: Joi.string().allow(''),
  TIMEWEB_REGION: Joi.string().allow(''),
  TIMEWEB_ENDPOINT: Joi.string().allow(''),
}).unknown().required();

const { error, value: envVars } = envVarsSchema.validate(process.env);

if (error) {
  throw new Error(`Configuration validation error: ${error.message}`);
}

const config = {
  env: envVars.NODE_ENV,
  port: envVars.PORT,
  jwtSecret: envVars.JWT_SECRET,
  serviceUserContextSecret: envVars.SERVICE_USER_CONTEXT_SECRET,
  integrationServiceContextSecret: envVars.INTEGRATION_SERVICE_CONTEXT_SECRET,
  jwtExpiresIn: '7d',
  mysql: {
    username: envVars.MYSQL_USER,
    password: envVars.MYSQL_PASSWORD,
    database: envVars.MYSQL_DB,
    host: envVars.MYSQL_HOST,
    port: envVars.MYSQL_PORT,
    dialect: 'mysql',
    dialectOptions: {
      charset: 'utf8mb4',
    },
  },
  modelsDir: envVars.MODELS_DIR,
  nats: {
    host: envVars.NATS_HOST,
    port: envVars.NATS_PORT,
    token: envVars.NATS_TOKEN,
    queueName: envVars.NATS_QUEUE_NAME,
  },
  storage: {
    accessKeyId: envVars.TIMEWEB_ACCESS_KEY_ID,
    accessKey: envVars.TIMEWEB_SECRET_ACCESS_KEY,
    bucketName: envVars.TIMEWEB_BUCKET_NAME,
    region: envVars.TIMEWEB_REGION,
    endPoint: envVars.TIMEWEB_ENDPOINT,
  },
};

export default config;
