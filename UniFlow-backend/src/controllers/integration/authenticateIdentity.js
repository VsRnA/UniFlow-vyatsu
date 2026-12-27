import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import db from '#db';
import config from '#config/config.js';
import { UnauthorizedError } from '#errors';

export default async ({ payload }) => {
  const identity = await db.ExternalIdentity.findOne({
    where: {
      provider: payload.provider,
      applicationId: payload.applicationId,
      externalUserId: payload.externalUserId,
    },
  });
  if (!identity) throw new UnauthorizedError('Аккаунт канала не привязан к UniFlow');

  const person = await db.UniversityIdentityClaim.findOne({
    where: {
      sourceId: identity.universitySourceId,
      externalPersonId: identity.universityPersonExternalId,
      status: 'active',
      hasActiveMembership: true,
    },
  });
  if (!person) throw new UnauthorizedError('Доступ к аккаунту UniFlow отключён');

  const token = jwt.sign({
    userId: identity.userId,
    identityId: identity.id,
  }, config.jwtSecret, {
    jwtid: randomUUID(),
    expiresIn: config.jwtExpiresIn,
  });
  return {
    token,
    tokenType: 'JWT',
    expiresIn: config.jwtExpiresIn,
    userId: identity.userId,
  };
};
