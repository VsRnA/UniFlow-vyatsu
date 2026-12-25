import { fileURLToPath } from 'node:url';
import RefParser from 'json-schema-ref-parser';
import OpenApiRequest from 'openapi-request-validator';
import Ajv from 'ajv';
import { isCalendarDate } from '#adapters/scheduleSource/vyatsu/schedule.js';

const OpenAPIRequestValidator = OpenApiRequest.default;
const openApiPath = fileURLToPath(new URL('../../schemas/nats/openapi.yml', import.meta.url));

export default async () => {
  const openapi = await RefParser.dereference(openApiPath);
  const ajv = new Ajv();
  ajv.addFormat('date', isCalendarDate);
  ajv.addFormat('uri', (value) => URL.canParse(value));

  return Object.entries(openapi.paths || {}).map(([subject, definition]) => ({
    subject,
    operationId: definition.request.operationId,
    validateResponse: ajv.compile(definition.request.responses.OK.content['application/json'].schema),
    validator: new OpenAPIRequestValidator(definition.request),
  }));
};
