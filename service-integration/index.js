import nats from '#infrastructure/nats.js';
import { subscribeNats } from '#infrastructure/natsSubscribe.js';
import { closeDatabase, connectDatabase } from '#infrastructure/sequelize.js';
import createHttpServer from '#infrastructure/http.js';
import startTelegramBot from '#infrastructure/telegramBot.js';
import startMaxBot from '#infrastructure/maxBot.js';
import config, { validateConfig } from '#config';

let httpServer;
let telegramBot;
let maxBot;

try {
  await validateConfig();
  await nats.initConnection();
  await connectDatabase();
  await subscribeNats();
  await new Promise((resolve, reject) => {
    httpServer = createHttpServer().listen(config.HTTP_PORT, resolve);
    httpServer.once('error', reject);
  });
  console.info(`Integration service is ready on HTTP port ${config.HTTP_PORT}`);
  telegramBot = startTelegramBot({
    token: config.TELEGRAM_BOT_TOKEN,
    webAppUrl: config.TELEGRAM_WEBAPP_URL,
  });
  maxBot = startMaxBot({
    token: config.MAX_BOT_TOKEN,
    webAppUrl: config.TELEGRAM_WEBAPP_URL,
  });

  let shuttingDown = false;
  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    console.info(`Integration service shutting down (${signal})`);
    if (httpServer?.listening) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
    await Promise.all([nats.drain(), closeDatabase(), telegramBot?.close(), maxBot?.close()]);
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
  if (httpServer?.listening) await new Promise((resolve) => httpServer.close(resolve));
  await Promise.allSettled([nats.close(), closeDatabase()]);
}
