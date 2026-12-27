import { randomUUID } from 'node:crypto';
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
    if (!claim || claim.status !== 'active' || !claim.hasActiveMembership) {
      return {
        error: 'unavailable',
      };
    }
    if (!claim.expiresAt || claim.expiresAt.getTime() <= Date.now()) {
      return {
        error: 'expired',
      };
    }
    if (claim.failedAttempts >= MAX_FAILED_ATTEMPTS) {
      return {
        error: 'locked',
      };
    }

    const identities = await db.ExternalIdentity.findAll({
      where: {
        universitySourceId: payload.sourceId,
        universityPersonExternalId: claim.externalPersonId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    const [existingPersonIdentity] = identities;
    if (identities.some((identity) => identity.userId !== existingPersonIdentity.userId)) {
      return {
        error: 'channel_linked',
      };
    }
    const detached = identities.filter((row) => (
      row.externalUserId === null && row.provider === payload.provider
    ));
    const active = identities.filter((row) => row.externalUserId !== null);
    const providers = new Set(active.map((identity) => identity.provider));
    if (claim.usedAt) {
      const previous = new Set(identities.map((row) => row.provider));
      const secondMessenger = (payload.provider === 'telegram' && previous.has('max'))
        || (payload.provider === 'max' && previous.has('telegram'));
      if ((!secondMessenger && !detached.length) || providers.has(payload.provider)) {
        return {
          error: 'used',
        };
      }
    }

    const expected = Buffer.from(claim.verifier || '', 'hex');
    const matches = expected.length === verifier.length && timingSafeEqual(expected, verifier);
    if (!matches) {
      await claim.increment('failedAttempts', {
        by: 1,
        transaction,
      });
      return {
        error: 'invalid',
      };
    }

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
      if (!alreadyLinkedToPerson) {
        return {
          error: 'channel_linked',
        };
      }
      await claim.update({
        usedAt: new Date(),
      }, {
        transaction,
      });
      return {
        userId: existingPersonIdentity.userId,
        identityId: existingChannelIdentity.id,
      };
    }

    if (['telegram', 'max'].includes(payload.provider) && providers.has(payload.provider)) {
      return {
        error: 'channel_linked',
      };
    }

    let userId = existingPersonIdentity?.userId;
    if (!userId) {
      const existingUser = await db.User.findOne({
        where: {
          email: claim.email,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (existingUser) {
        return {
          error: 'email_exists',
        };
      }

      const userRole = await rUserRoles.get('user', {
        sequelizeOptions: {
          transaction,
        },
      });
      const user = await db.User.create({
        email: claim.email,
        firstName: claim.firstName,
        lastName: claim.lastName,
        middleName: claim.middleName,
        passwordHash: null,
        roleId: userRole.id,
      }, {
        transaction,
      });
      await rUserRoleAssignments.create({
        userId: user.id,
        roleIds: [userRole.id],
      }, {
        sequelizeOptions: {
          transaction,
        },
      });
      userId = user.id;
    }
    const identity = await db.ExternalIdentity.create({
      userId,
      provider: payload.provider,
      applicationId: payload.applicationId,
      externalUserId: payload.externalUserId,
      universitySourceId: payload.sourceId,
      universityPersonExternalId: claim.externalPersonId,
      linkedAt: new Date(),
    }, {
      transaction,
    });
    // A fresh row ID keeps previously issued sessions revoked after relinking.
    for (const row of detached) {
      await row.destroy({
        transaction,
      });
    }
    await rUniversityEnrollments.linkForPerson({
      sourceId: payload.sourceId,
      externalPersonId: claim.externalPersonId,
      userId,
    }, {
      sequelizeOptions: {
        transaction,
      },
    });
    if (!claim.usedAt) {
      await claim.update({
        usedAt: new Date(),
      }, {
        transaction,
      });
    }
    return {
      identityId: identity.id,
      userId,
    };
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
  const token = jwt.sign({
    userId: outcome.userId,
    identityId: outcome.identityId,
  }, config.jwtSecret, {
    jwtid: randomUUID(),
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
