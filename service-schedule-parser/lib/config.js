import 'dotenv/config';
import Ajv from 'ajv';
import schemas from '#schemas';

const config = { ...process.env };
const environmentValidator = new Ajv({
  coerceTypes: true,
  useDefaults: true,
  removeAdditional: 'all',
}).compile(schemas.environment);

export async function validateConfig() {
  if (environmentValidator(config)) return;

  const errors = environmentValidator.errors
    .map((error) => `${error.instancePath.slice(1)} ${error.message}`)
    .join(', ');
  throw new Error(`Config validation error: ${errors}`);
}

export default config;
