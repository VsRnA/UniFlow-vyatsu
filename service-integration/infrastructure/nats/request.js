import { JSONCodec } from 'nats';

const codec = JSONCodec();

export function normalizeRequest(message) {
  const envelope = message.data.length ? codec.decode(message.data) : {};
  const headers = message.headers?.toRecord() || {};

  if (
    envelope.payload !== undefined
    || envelope.query !== undefined
    || envelope.context !== undefined
  ) {
    const {
      payload,
      query,
      context,
      ...combinedPayload
    } = envelope;
    return {
      payload: payload ?? combinedPayload,
      query: query ?? {},
      context: context ?? {},
      headers,
    };
  }

  return {
    payload: envelope,
    query: {},
    context: {},
    headers,
  };
}

export function validateRequest(request, route) {
  const validationErrors = route.validator.validateRequest({
    headers: {
      'content-type': 'application/json',
    },
    params: {},
    query: request.query,
    body: request.payload,
  });
  if (!validationErrors) return;

  const error = new Error('NATS request validation failed');
  error.code = 'ERR_VALIDATION';
  error.data = validationErrors.errors;
  throw error;
}

export function encodeResponse(response) {
  return codec.encode(response);
}
