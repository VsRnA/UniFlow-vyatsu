import { startReminders } from '#services/deadlines.js';
import nats from '#infrastructure/nats.js';
import sequelize from './config/sequelize.js';
import config from './config/config.js';
import app from './config/express.js';
import natsOperations from './src/operations/integration.js';
import { loadOpenapiRoutes } from './src/lib/openapi.js';
import { subscribeNatsRoutes } from './src/infrastructure/natsSubscribe.js';

let shuttingDown = false;
let stopReminders;

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  await stopReminders?.();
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
    const routes = await loadOpenapiRoutes('src/docs/nats/openapi.yml');
    subscribeNatsRoutes({
      natsGateway: nats,
      routes: routes.map((route) => ({
        ...route,
        path: route.path.replace(/^\//, ''),
      })),
      operations: natsOperations,
    });
    stopReminders = startReminders();
    console.log('Connection to the NATS server - successfully.');
  }

  app.listen(config.port, () => {
    console.info(`Server started on port ${config.port}`);
  });

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
} catch (err) {
  console.error('Server init error:', err);
  await stopReminders?.();
  await Promise.allSettled([nats?.close(), sequelize.close()]);
  process.exitCode = 1;
}

export default app;
