import config, { validateConfig } from '#config';
import nats from '#infrastructure/nats.js';
import { subscribeNats } from '#infrastructure/natsSubscribe.js';
import { closeDatabase, connectDatabase } from '#infrastructure/sequelize.js';
import { runCronTasks, stopCronTasks } from '#infrastructure/cron.js';
import { startScheduleMetrics } from '#infrastructure/scheduleMetrics.js';

try {
  console.info('Validating config...');
  await validateConfig();
  console.info('Initializing NATS gateway...');
  await nats.initConnection();
  console.info('Connecting database...');
  await connectDatabase();
  await subscribeNats();
  if (config.CRON_ENABLE) {
    console.info('Starting cron tasks...');
    await runCronTasks();
  }
  const metrics = startScheduleMetrics(config.SCHEDULE_METRICS_PORT);
  console.info(`Academic service connected to NATS at ${config.NATS_HOST}:${config.NATS_PORT}`);
  console.info('Ready!');

  let shuttingDown = false;
  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    metrics?.close();
    console.info(`Academic service shutting down (${signal})`);
    stopCronTasks();
    await Promise.all([
      nats.drain(),
      closeDatabase(),
    ]);
  }

  process.once('SIGINT', () => shutdown('SIGINT').catch((error) => {
    console.error('Academic service shutdown failed:', error);
    process.exitCode = 1;
  }));
  process.once('SIGTERM', () => shutdown('SIGTERM').catch((error) => {
    console.error('Academic service shutdown failed:', error);
    process.exitCode = 1;
  }));
} catch (error) {
  console.error('Startup error:', error);
  stopCronTasks();
  process.exitCode = 1;
  const cleanupResults = await Promise.allSettled([
    nats.close(),
    closeDatabase(),
  ]);
  cleanupResults
    .filter((result) => result.status === 'rejected')
    .forEach((result) => console.error('Startup cleanup failed:', result.reason));
}
