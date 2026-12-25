import { CronJob } from 'cron';
import schemas from '#schemas';
import config from '#config';
import { QueryTypes } from 'sequelize';
import { sequelize } from '#db';
import { loadOperations } from './operations.js';

const jobs = [];

export async function runCronTasks() {
  const operations = await loadOperations();

  for (const task of schemas.cron) {
    const operation = operations.get(task.operationId);
    if (!operation?.handler) {
      throw new Error(`Cron operation not found: ${task.operationId}`);
    }

    const job = new CronJob(task.cron, async () => {
      try {
        await sequelize.transaction(async (transaction) => {
          const [lock] = await sequelize.query(
            'SELECT pg_try_advisory_xact_lock(194742, hashtext(:operationId)) AS locked',
            {
              replacements: { operationId: task.operationId },
              type: QueryTypes.SELECT,
              transaction,
            },
          );
          if (!lock.locked) {
            console.info(`Skipping cron task ${task.operationId}: another replica holds the lock`);
            return;
          }

          await operation.handler({ payload: task.payload });
        });
      } catch (error) {
        console.error(`Cron task ${task.operationId} failed:`, error);
      }
    }, null, false, config.APP_TIMEZONE);
    jobs.push(job);
    job.start();
  }
}

export function stopCronTasks() {
  jobs.forEach((job) => job.stop());
  jobs.length = 0;
}
