import { connect, JSONCodec } from 'nats';
import config from '#config';

const codec = JSONCodec();
let connection;

export async function connectNats() {
  connection = await connect({
    servers: `${config.NATS_HOST}:${config.NATS_PORT}`,
    user: config.NATS_USER,
    pass: config.NATS_PASSWORD,
    name: 'service-schedule-parser',
    maxReconnectAttempts: -1,
    reconnectTimeWait: 1000,
  });
}

export function subscribe(subject, options) {
  if (!connection || connection.isClosed()) {
    throw new Error('NATS connection has not been initialized');
  }
  return connection.subscribe(subject, options);
}

export function encodeResponse(response) {
  return codec.encode(response);
}

export function decodeRequest(message) {
  return message.data.length ? codec.decode(message.data) : {};
}

export async function closeNats() {
  if (!connection) return;
  await connection.drain();
  connection = undefined;
}
