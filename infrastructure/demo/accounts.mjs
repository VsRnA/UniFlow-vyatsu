import { randomInt } from 'node:crypto';
import { readFileSync } from 'node:fs';
import db from '#db';
import verify from '#services/createClaimCodeVerifier.js';

const { people, reissue, groups, renew, check, programs, codes: savedCodes } = JSON.parse(readFileSync(0, 'utf8'));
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
      lastName, middleName, semester, subgroup, groups: memberships,
      email,
      role: membership,
      group: code,
      externalPersonId,
    } of people) {
      if (check) {
        const { userId } = await db.ExternalIdentity.findOne({
          where: { provider: 'demo', applicationId: 'local', externalUserId: key },
          transaction, rejectOnEmpty: true,
        });
        const claimCode = savedCodes[email];
        if (claimCode !== null) {
          const claim = await db.UniversityIdentityClaim.findOne({
            where: { sourceId, externalPersonId, email }, transaction, rejectOnEmpty: true,
          });
          if (claim.verifier !== verify({ sourceId, email, claimCode })) throw Error('Код не совпадает для ' + key);
        }
        for (const externalGroupId of memberships) {
          const { groupId } = await db.UniversityEnrollment.findOne({
            where: { sourceId, externalPersonId, userId, externalGroupId, role: membership, status: 'active' },
            transaction, rejectOnEmpty: true,
          });
          await db.UserGroupMembership.findOne({
            where: { userId, groupId, role: membership, status: 'active' },
            transaction, rejectOnEmpty: true,
          });
        }
        continue;
      }
      if (renew) {
        const claim = await db.UniversityIdentityClaim.findOne({
          where: { sourceId, externalPersonId, email, sourceVersion, status: 'active' },
          transaction, lock: transaction.LOCK.UPDATE,
        });
        if (!claim) continue;
        if (claim.usedAt) {
          const linked = await db.ExternalIdentity.findAll({
            where: { universitySourceId: sourceId, universityPersonExternalId: externalPersonId },
            transaction,
          });
          const providers = new Set(linked.map(identity => identity.provider));
          if (providers.has('telegram') === providers.has('max')) continue;
        }
        await claim.update({ ...newCode(email), usedAt: claim.usedAt }, { transaction });
        continue;
      }
      console.error('Профиль', key);
      const [group] = await db.StudyGroup.findOrCreate({
        where: { code },
        defaults: { name: code, studyYear: programs?.find(p => p.group === code).studyYear },
        transaction,
      });
      const [user, created] = await db.User.findOrCreate({
        where: { email },
        defaults: {
          firstName,
          lastName, middleName,
          avatar: key === 'favt3-anna.ivanova' ? '/design-system/account/avatar.png' : null,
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
      await enroll(user.id, group, externalPersonId, membership, transaction, '', { semester, subgroup });
      for (const [i, other] of (memberships?.slice(1) ?? []).entries()) {
        const second = await db.StudyGroup.findOne({ where: { code: other }, transaction, rejectOnEmpty: true });
        await enroll(user.id, second, externalPersonId, membership, transaction, '-' + (i + 1));
      }
      if (groups) {
        await db.UniversityGroupMapping.findOrCreate({
          where: { sourceId, externalGroupId: code },
          defaults: { groupId: group.id, status: 'active', sourceVersion },
          transaction,
        });
      }
      if (!groups && key === 'leader') {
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
      const values = newCode(email);
      if (current) await current.update(values, { transaction });
      else
        await db.UniversityIdentityClaim.create(
          {
            ...where,
            ...values,
            email,
            firstName,
            lastName, middleName,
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

function newCode(email) {
  let claimCode;
  do claimCode = String(randomInt(100000, 1000000));
  while (Object.values(codes).includes(claimCode));
  codes[email] = claimCode;
  return {
    usedAt: null,
    verifier: verify({ sourceId, email, claimCode }),
    expiresAt: new Date(Date.now() + 86400000),
    failedAttempts: 0,
  };
}

async function enroll(userId, group, externalPersonId, role, transaction, suffix = '', profile = {}) {
  await db.UserGroupMembership.findOrCreate({
    where: { userId, groupId: group.id },
    defaults: { role, ...profile },
    transaction,
  });
  await db.UniversityEnrollment.findOrCreate({
    where: { sourceId, externalMembershipId: externalPersonId + suffix },
    defaults: {
      externalPersonId,
      externalGroupId: group.code,
      userId,
      groupId: group.id,
      role, ...profile,
      status: 'active',
      sourceVersion,
    },
    transaction,
  });
}
