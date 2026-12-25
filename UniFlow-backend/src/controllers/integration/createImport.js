import { ValidationError } from '#errors';
import { rIntegrationImports } from '#repos';

export default ({ payload, headers }) => {
  const idempotencyKey = headers['idempotency-key'];
  if (typeof idempotencyKey !== 'string' || idempotencyKey.length < 8 || idempotencyKey.length > 128) {
    throw new ValidationError('Idempotency-Key должен содержать от 8 до 128 символов');
  }

  return rIntegrationImports.create({ ...payload, idempotencyKey });
};
