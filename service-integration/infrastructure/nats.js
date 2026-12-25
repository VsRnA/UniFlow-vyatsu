import config from '#config';
import { contextHook } from './context.js';
import { NatsGateway } from './nats/gateway.js';

export default new NatsGateway({
  host: config.NATS_HOST,
  port: config.NATS_PORT,
  user: config.NATS_USER,
  pass: config.NATS_PASSWORD,
  name: 'service-integration',
  contextHook,
});
