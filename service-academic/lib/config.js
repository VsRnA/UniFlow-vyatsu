import 'dotenv/config';
import Ajv from 'ajv';
import schemas from '#schemas';

/**
 * Configuration from environment variables
 * @type {Config}
 */
const config = { ...process.env };

const environmentValidator = new Ajv({
  coerceTypes: true,
  useDefaults: true,
  removeAdditional: 'all',
}).compile(schemas.environment);

const validationResult = environmentValidator(config);

export async function validateConfig() {
  if (!validationResult) {
    const errors = environmentValidator.errors
      .map((error) => {
        const list = error.params?.allowedValues
          ? `: ${error.params?.allowedValues.join(', ')}`
          : '';
        return `${error.instancePath.slice(1)} ${error.message}${list}`;
      }).join(', ');
    throw new Error(`Config validation error: ${errors}`);
  }

  try {
    new Intl.DateTimeFormat('en', { timeZone: config.APP_TIMEZONE });
  } catch {
    throw new Error('Config validation error: APP_TIMEZONE must be a valid time zone');
  }
}

export default config;
