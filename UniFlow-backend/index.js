import nats from '#infrastructure/nats.js';
import sequelize from './config/sequelize.js';
import config from './config/config.js';
import app from './config/express.js';

let shuttingDown = false;

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(`Shutting down (${signal})...`);

  if (app.listening) {
    await new Promise((resolve) => {
      app.close(resolve);
    });
  }

  const results = await Promise.allSettled([
    nats?.close(),
    sequelize.close(),
  ]);
  results.filter((result) => result.status === 'rejected')
    .forEach((result) => console.error('Shutdown error:', result.reason));
}

try {
  await sequelize.authenticate();
  console.log('Connection to the database - successfully.');

  if (nats) {
    await nats.initConnection();
  }
  if (nats) console.log('Connection to the NATS server - successfully.');

  app.listen(config.port, () => {
    console.info(`Server started on port ${config.port}`);
  });

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
} catch (err) {
  console.error('Server init error:', err);
  await Promise.allSettled([nats?.close(), sequelize.close()]);
  process.exitCode = 1;
}

export default app;
