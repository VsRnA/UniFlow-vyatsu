import $RefParser from 'json-schema-ref-parser';
import OpenApiRequest from 'openapi-request-validator';
import OpenApiCoercer from 'openapi-request-coercer';
import { ValidationError } from '#errors';

const OpenAPIRequestValidator = OpenApiRequest.default;
const OpenAPIRequestCoercer = OpenApiCoercer.default;

const AJV_OPTIONS = {
  discriminator: true,
};

const CUSTOM_FORMATS = {
  'password-utf8-72-bytes': (value) => (
    typeof value === 'string' && Buffer.byteLength(value, 'utf8') <= 72
  ),
};

const DEFAULT_HEADERS = {
  'content-type': 'application/json',
};
const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const HTTP_METHODS = new Set(['get', 'post', 'put', 'patch', 'delete', 'options', 'head', 'trace']);

export async function loadOpenapiRoutes(schemaFile) {
  const openapi = await $RefParser.dereference(schemaFile);

  return Object.entries(openapi?.paths || {}).flatMap(([path, pathItem]) => {
    const pathParameters = pathItem.parameters || [];

    return Object.entries(pathItem)
      .filter(([verb]) => HTTP_METHODS.has(verb.toLowerCase()))
      .map(([verb, operation]) => {
        const operationParameters = operation.parameters || [];
        const operationParameterKeys = new Set(operationParameters.map(({ name, in: location }) => `${location}:${name}`));
        const props = {
          ...operation,
          parameters: [
            ...pathParameters.filter(({ name, in: location }) => !operationParameterKeys.has(`${location}:${name}`)),
            ...operationParameters,
          ],
        };

        return {
          path: normalizePath(path),
          verb: verb.toLowerCase(),
          operationId: props.operationId,
          validator: new OpenAPIRequestValidator({
            ...props,
            ajvOptions: AJV_OPTIONS,
            customFormats: CUSTOM_FORMATS,
          }),
          typeCast: props.parameters.length
            ? new OpenAPIRequestCoercer(props)
            : null,
        };
      });
  });
}

function normalizePath(path) {
  return path
    .replace(/\{([^}]+)\}/g, (_, paramName) => `:${paramName}`)
    .replace(/^\/api(?=\/)/, '')
    .replace(/\/$/, '');
}

export function validateRequest(request, openapiRoute) {
  const contentType = request.headers?.['content-type'] || '';

  if (contentType.includes('multipart/form-data') || contentType.includes(XLSX_MIME)) {
    return request;
  }

  const httpRequest = {
    headers: request.headers || DEFAULT_HEADERS,
    params: request.params || {},
    query: request.query || {},
    body: request.payload || {},
  };

  if (openapiRoute.typeCast) {
    openapiRoute.typeCast.coerce(httpRequest);
  }

  const validationErrors = openapiRoute.validator.validateRequest(httpRequest);

  if (validationErrors && (!Array.isArray(validationErrors) || validationErrors.length)) {
    throw new ValidationError('Ошибка валидации запроса', {
      code: 'REQUEST_VALIDATION_FAILED',
      data: {
        errors: formatValidationErrors(validationErrors.errors || validationErrors),
        operationId: openapiRoute.operationId,
      },
    });
  }

  return {
    ...request,
    params: httpRequest.params,
    query: httpRequest.query,
  };
}

function formatValidationErrors(errors) {
  if (!errors || !Array.isArray(errors)) {
    return [];
  }

  return errors.map((error) => ({
    path: error.path || error.dataPath || 'unknown',
    message: error.message,
    ...(error.params && {
      params: error.params,
    }),
    ...(error.errorCode && {
      code: error.errorCode,
    }),
  }));
}
