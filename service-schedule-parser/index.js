import { validateConfig } from '#config';
import { closeNats, connectNats } from '#infrastructure/nats.js';
import { subscribeNats } from '#infrastructure/natsSubscribe.js';

try {
  await validateConfig();
  await connectNats();
  await subscribeNats();
  console.info('Schedule Parser service is ready');

  let shuttingDown = false;
  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    console.info(`Schedule Parser service shutting down (${signal})`);
    await closeNats();
  }

  process.once('SIGINT', () => shutdown('SIGINT').catch((error) => {
    console.error('Schedule Parser shutdown failed:', error);
    process.exitCode = 1;
  }));
  process.once('SIGTERM', () => shutdown('SIGTERM').catch((error) => {
    console.error('Schedule Parser shutdown failed:', error);
    process.exitCode = 1;
  }));
} catch (error) {
  console.error('Schedule Parser startup failed:', error);
  process.exitCode = 1;
  await closeNats().catch((closeError) => {
    console.error('Schedule Parser NATS cleanup failed:', closeError);
  });
}
