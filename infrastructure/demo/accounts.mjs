import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import db from '#db';
import verify from '#services/createClaimCodeVerifier.js';

const { people, reissue } = JSON.parse(readFileSync(0, 'utf8'));
const ids = {},
  codes = {};
const sourceId = 'vyatsu';
const sourceVersion = 'demo-v1';
try {
  await db.sequelize.transaction(async (transaction) => {
    const role = await db.UserRole.findOne({ where: { keyWord: 'user' }, transaction, rejectOnEmpty: true });
    for (const {
      key,
      firstName,
      lastName,
      email,
      role: membership,
      group: code,
      externalPersonId,
    } of people) {
      console.error('Профиль', key);
      const [group] = await db.StudyGroup.findOrCreate({
        where: { code },
        defaults: { name: code },
        transaction,
      });
      const [user, created] = await db.User.findOrCreate({
        where: { email },
        defaults: {
          firstName,
          lastName,
          roleId: role.id,
          selectedGroupId: group.id,
          passwordHash: null,
        },
        transaction,
      });
      ids[key] = user.id;
      // claimIdentity resolves an existing email through the university identity.
      const identity = {
        provider: 'demo',
        applicationId: 'local',
        externalUserId: key,
        userId: user.id,
        universitySourceId: sourceId,
        universityPersonExternalId: externalPersonId,
      };
      if (created) {
        await db.UserRoleAssignment.create({ userId: user.id, userRoleId: role.id }, { transaction });
        await db.ExternalIdentity.create({ ...identity, linkedAt: new Date() }, { transaction });
      } else await db.ExternalIdentity.findOne({ where: identity, transaction, rejectOnEmpty: true });
      await enroll(user.id, group, externalPersonId, membership, transaction);
      if (key === 'leader') {
        const [second] = await db.StudyGroup.findOrCreate({
          where: { code: 'ИТ-22' },
          defaults: { name: 'ИТ-22' },
          transaction,
        });
        await enroll(user.id, second, externalPersonId, 'student', transaction, '-second');
      }
      const where = { sourceId, externalPersonId };
      const current = await db.UniversityIdentityClaim.findOne({
        where,
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (current?.usedAt && key !== reissue) continue;
      const claimCode = randomBytes(12).toString('hex');
      codes[email] = claimCode;
      const values = {
        usedAt: null,
        verifier: verify({ sourceId, email, claimCode }),
        expiresAt: new Date(Date.now() + 86400000),
        failedAttempts: 0,
      };
      if (current) await current.update(values, { transaction });
      else
        await db.UniversityIdentityClaim.create(
          {
            ...where,
            ...values,
            email,
            firstName,
            lastName,
            status: 'active',
            sourceVersion,
            hasActiveMembership: true,
          },
          { transaction },
        );
    }
  });
  console.log(JSON.stringify({ ids, codes }));
} finally {
  await db.sequelize.close();
}

async function enroll(userId, group, externalPersonId, role, transaction, suffix = '') {
  await db.UserGroupMembership.findOrCreate({
    where: { userId, groupId: group.id },
    defaults: { role },
    transaction,
  });
  await db.UniversityEnrollment.findOrCreate({
    where: { sourceId, externalMembershipId: externalPersonId + suffix },
    defaults: {
      externalPersonId,
      externalGroupId: group.code,
      userId,
      groupId: group.id,
      role,
      status: 'active',
      sourceVersion,
    },
    transaction,
  });
}
