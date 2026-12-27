import db from '#db';
import { rStudyGroups, rStudentNotices, rUserGroupMemberships } from '#repos';
import notify from './studentNotice.js';

const students = ['student', 'leader'];

// A failed notification must not undo file uploads or replay an already committed command.
export async function afterChange(operation, send) {
  try {
    await send();
  } catch (error) {
    console.error('Notice creation failed', {
      operation,
      code: error.code,
    });
  }
}

export async function groupNotice({
  groupCode, groupId, category, body, actorId, roles = students, recipientIds, excluded = [],
  subgroup, eventKey, quizId,
}) {
  if (!groupCode && !groupId) throw new Error('Missing notice group');
  return db.sequelize.transaction(async (transaction) => {
    const options = {
      sequelizeOptions: {
        transaction,
      },
    };
    const group = await rStudyGroups.find({
      id: groupId,
      code: groupCode,
      isActive: true,
    }, {
      sequelizeOptions: {
        transaction,
        ...(eventKey && {
          lock: transaction.LOCK.UPDATE,
        }),
      },
    });
    if (!group) return;
    const skip = new Set([...excluded, actorId]);
    if (eventKey) {
      const existing = await rStudentNotices.list({
        groupId: group.id,
        eventKey,
      }, options);
      for (const row of existing) skip.add(row.userId);
    }
    const members = await rUserGroupMemberships.list({
      groupId: group.id,
      status: 'active',
      role: roles,
      userId: recipientIds ?? undefined,
    }, {
      sequelizeOptions: {
        transaction,
        include: [],
        attributes: ['userId', 'subgroup', 'role'],
      },
    });
    const rows = members
      .filter((m) => !skip.has(m.userId) && (!subgroup || m.role === 'teacher' || !m.subgroup || m.subgroup === subgroup))
      .map(({ userId }) => ({
        userId,
        groupId: group.id,
        body,
        eventKey,
        ...(quizId && {
          targetKind: 'quiz',
          targetId: quizId,
        }),
      }));
    if (rows.length) await notify(category, rows, options);
  });
}

export async function universityNotice(announcement, actorId) {
  const event = !!announcement.card?.eventDescription;
  await db.sequelize.transaction(async (transaction) => {
    const members = await rUserGroupMemberships.list({
      status: 'active',
    }, {
      sequelizeOptions: {
        transaction,
        attributes: ['userId', 'groupId'],
        include: [{
          model: db.StudyGroup,
          as: 'group',
          attributes: [],
          required: true,
          where: {
            isActive: true,
          },
        }],
      },
    });
    const rows = members.filter((m) => m.userId !== actorId).map(({ userId, groupId }) => ({
      userId,
      groupId,
      eventKey: `news:${announcement.id}`,
      body: (event ? 'Новое мероприятие · ' : 'Новое объявление · ') + announcement.title,
    }));
    if (rows.length) {
      await notify(event ? 'events' : 'announcements', rows, {
        sequelizeOptions: {
          transaction,
        },
      });
    }
  });
}
