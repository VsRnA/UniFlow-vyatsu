import { connect, JSONCodec } from 'nats';
import config, { validateConfig } from '#config';

const codec = JSONCodec();
let connection;

try {
  await validateConfig();
  connection = await connect({
    servers: `${config.NATS_HOST}:${config.NATS_PORT}`,
    user: config.NATS_USER,
    pass: config.NATS_PASSWORD,
    maxReconnectAttempts: 0,
  });
  const message = await connection.request(
    'scheduleParser.v1.health',
    codec.encode({ payload: {} }),
    { timeout: 2000 },
  );
  const response = codec.decode(message.data);

  if (response?.data?.status !== 'ready') throw new Error('Schedule Parser is not ready');
} catch (error) {
  console.error('Schedule Parser healthcheck failed:', error.message);
  process.exitCode = 1;
} finally {
  await connection?.close();
}
