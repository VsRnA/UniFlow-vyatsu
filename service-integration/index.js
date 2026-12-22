import nats from '#infrastructure/nats.js';
import { subscribeNats } from '#infrastructure/natsSubscribe.js';
import { closeDatabase, connectDatabase } from '#infrastructure/sequelize.js';
import { validateConfig } from '#config';

try {
  await validateConfig();
  await nats.initConnection();
  await connectDatabase();
  await subscribeNats();
  console.info('Integration service is ready');

  let shuttingDown = false;
  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    console.info(`Integration service shutting down (${signal})`);
    await Promise.all([nats.drain(), closeDatabase()]);
  }

  process.once('SIGINT', () => shutdown('SIGINT').catch((error) => {
    console.error('Integration service shutdown failed:', error);
    process.exitCode = 1;
  }));
  process.once('SIGTERM', () => shutdown('SIGTERM').catch((error) => {
    console.error('Integration service shutdown failed:', error);
    process.exitCode = 1;
  }));
} catch (error) {
  console.error('Integration service startup failed:', error);
  process.exitCode = 1;
  await Promise.allSettled([nats.close(), closeDatabase()]);
}
