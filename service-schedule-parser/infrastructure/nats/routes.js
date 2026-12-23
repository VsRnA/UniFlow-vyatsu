import { fileURLToPath } from 'node:url';
import RefParser from 'json-schema-ref-parser';
import OpenApiRequest from 'openapi-request-validator';

const OpenAPIRequestValidator = OpenApiRequest.default;
const openApiPath = fileURLToPath(new URL('../../schemas/nats/openapi.yml', import.meta.url));

export default async () => {
  const openapi = await RefParser.dereference(openApiPath);

  return Object.entries(openapi.paths || {}).map(([subject, definition]) => ({
    subject,
    operationId: definition.request.operationId,
    validator: new OpenAPIRequestValidator(definition.request),
  }));
};
