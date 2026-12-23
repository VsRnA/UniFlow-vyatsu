import { CronJob } from 'cron';
import schemas from '#schemas';
import config from '#config';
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
        await operation.handler({ payload: task.payload });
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
