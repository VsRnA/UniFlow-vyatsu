import { fileURLToPath } from 'node:url';
import $RefParser from 'json-schema-ref-parser';
import OpenApiRequest from 'openapi-request-validator';

const OpenAPIRequestValidator = OpenApiRequest.default;
const openApiPath = fileURLToPath(new URL('../../schemas/nats/openapi.yml', import.meta.url));
const NATS_VERBS = new Set(['request', 'publish', 'queue', 'eventbus']);

export default async () => {
  const openapi = await $RefParser.dereference(openApiPath);

  return Object.entries(openapi.paths || {}).flatMap(([subject, verbs]) => (
    Object.entries(verbs)
      .filter(([verb]) => NATS_VERBS.has(verb))
      .map(([verb, definition]) => ({
        path: subject,
        verb,
        operationId: definition.operationId,
        validator: new OpenAPIRequestValidator(definition),
      }))
  ));
};
