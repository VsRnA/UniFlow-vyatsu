import { timingSafeEqual } from 'node:crypto';
import jwt from 'jsonwebtoken';
import db from '#db';
import config from '#config/config.js';
import { rUniversityEnrollments, rUserRoles, rUserRoleAssignments } from '#repos';
import { ConflictError, ForbiddenError, ValidationError } from '#errors';

const MAX_FAILED_ATTEMPTS = 5;

export default async ({ payload }) => {
  const verifier = Buffer.from(payload.verifier, 'hex');
  const outcome = await db.sequelize.transaction(async (transaction) => {
    const claim = await db.UniversityIdentityClaim.findOne({
      where: {
        sourceId: payload.sourceId,
        email: payload.email.trim().toLowerCase(),
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!claim || claim.status !== 'active' || !claim.hasActiveMembership) return { error: 'unavailable' };
    if (claim.usedAt) return { error: 'used' };
    if (!claim.expiresAt || claim.expiresAt.getTime() <= Date.now()) return { error: 'expired' };
    if (claim.failedAttempts >= MAX_FAILED_ATTEMPTS) return { error: 'locked' };

    const expected = Buffer.from(claim.verifier || '', 'hex');
    const matches = expected.length === verifier.length && timingSafeEqual(expected, verifier);
    if (!matches) {
      await claim.increment('failedAttempts', { by: 1, transaction });
      return { error: 'invalid' };
    }

    const existingPersonIdentity = await db.ExternalIdentity.findOne({
      where: {
        universitySourceId: payload.sourceId,
        universityPersonExternalId: claim.externalPersonId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    const existingChannelIdentity = await db.ExternalIdentity.findOne({
      where: {
        provider: payload.provider,
        applicationId: payload.applicationId,
        externalUserId: payload.externalUserId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (existingChannelIdentity) {
      const alreadyLinkedToPerson = existingPersonIdentity
        && existingChannelIdentity.userId === existingPersonIdentity.userId
        && existingChannelIdentity.universitySourceId === payload.sourceId
        && existingChannelIdentity.universityPersonExternalId === claim.externalPersonId;
      if (!alreadyLinkedToPerson) return { error: 'channel_linked' };
      await claim.update({ usedAt: new Date() }, { transaction });
      return { userId: existingPersonIdentity.userId };
    }

    let userId = existingPersonIdentity?.userId;
    if (!userId) {
      const existingUser = await db.User.findOne({
        where: { email: claim.email },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (existingUser) return { error: 'email_exists' };

      const userRole = await rUserRoles.get('user', { sequelizeOptions: { transaction } });
      const user = await db.User.create({
        email: claim.email,
        firstName: claim.firstName,
        lastName: claim.lastName,
        middleName: claim.middleName,
        passwordHash: null,
        roleId: userRole.id,
      }, { transaction });
      await rUserRoleAssignments.create({
        userId: user.id,
        roleIds: [userRole.id],
      }, { sequelizeOptions: { transaction } });
      userId = user.id;
    }
    await db.ExternalIdentity.create({
      userId,
      provider: payload.provider,
      applicationId: payload.applicationId,
      externalUserId: payload.externalUserId,
      universitySourceId: payload.sourceId,
      universityPersonExternalId: claim.externalPersonId,
      linkedAt: new Date(),
    }, { transaction });
    await rUniversityEnrollments.linkForPerson({
      sourceId: payload.sourceId,
      externalPersonId: claim.externalPersonId,
      userId,
    }, { sequelizeOptions: { transaction } });
    await claim.update({ usedAt: new Date() }, { transaction });
    return { userId };
  });

  if (outcome.error === 'unavailable' || outcome.error === 'invalid'
    || outcome.error === 'expired' || outcome.error === 'locked' || outcome.error === 'used') {
    throw new ValidationError('Код недействителен или срок его действия истёк');
  }
  if (outcome.error === 'channel_linked') {
    throw new ConflictError('Не удалось привязать канал; обратитесь в поддержку');
  }
  if (outcome.error === 'email_exists') {
    throw new ConflictError('Для этой почты уже существует аккаунт UniFlow');
  }
  if (!outcome.userId) throw new ForbiddenError('Не удалось привязать аккаунт');
  const token = jwt.sign({ userId: outcome.userId }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
  return {
    linked: true,
    token,
    tokenType: 'JWT',
    expiresIn: config.jwtExpiresIn,
    userId: outcome.userId,
  };
};
