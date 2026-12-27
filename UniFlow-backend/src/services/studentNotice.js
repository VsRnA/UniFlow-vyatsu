import { signalNotices } from '#infrastructure/noticeStream.js';
import { rStudentNotices } from '#repos';
import nats from '#infrastructure/nats.js';

async function deliver(category, userIds) {
  const recipients = await rStudentNotices.listRecipients({
    category,
    userIds,
  });
  // Only announce the category outside UniFlow. Grades and support text stay private.
  for (const { provider, applicationId, externalUserId } of recipients) {
    try {
      await nats.publish('integration.notifications.v1.deliver', {
        payload: {
          category,
          provider,
          applicationId,
          externalUserId,
        },
      });
    } catch {
      console.error('External notice publication failed', {
        category,
        provider,
      });
    }
  }
}

export default async function notify(category, data, options) {
  const rows = Array.isArray(data) ? data : [data];
  if (Array.isArray(data)) await rStudentNotices.bulkCreate(rows, options);
  else await rStudentNotices.create(data, options);
  const userIds = [...new Set(rows.map((row) => row.userId))];
  options.sequelizeOptions.transaction.afterCommit(() => {
    for (const row of rows) signalNotices(row);
    deliver(category, userIds).catch(() => {
      console.error('External notice publication failed', {
        category,
        count: userIds.length,
      });
    });
  });
}
