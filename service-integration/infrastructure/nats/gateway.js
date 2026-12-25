import { connect, JSONCodec } from 'nats';

const codec = JSONCodec();

const identityStatuses = new Map([
  ['REQUEST_VALIDATION_FAILED', 400],
  ['ERR_VALIDATION', 400],
  ['ERR_UNAUTHORIZED', 401],
  ['ERR_FORBIDDEN', 403],
  ['ERR_CONFLICT', 409],
]);

export class NatsGateway {
  constructor({ host, port, user, pass, name, contextHook }) {
    this.host = host;
    this.port = port;
    this.user = user;
    this.pass = pass;
    this.name = name;
    this.contextHook = contextHook;
    this.connection = undefined;
  }

  async initConnection() {
    if (this.connection && !this.connection.isClosed()) return;

    this.connection = await connect({
      servers: `${this.host}:${this.port}`,
      user: this.user,
      pass: this.pass,
      name: this.name,
      maxReconnectAttempts: -1,
      reconnectTimeWait: 1000,
    });
  }

  subscribe(subject, options) {
    return this.getConnection().subscribe(subject, options);
  }

  async publish(subject, payload = {}, options = {}) {
    const connection = this.getConnection();
    connection.publish(subject, codec.encode(await this.populateContext(payload)), options);
    await connection.flush();
  }

  async request(subject, payload = {}, options = {}) {
    const message = await this.getConnection().request(
      subject,
      codec.encode(await this.populateContext(payload)),
      {
        timeout: 30000,
        ...options,
      },
    );
    const response = codec.decode(message.data);

    if (response?.error) {
      const error = new Error(response.error.message || 'NATS request failed');
      error.name = response.error.name || 'NatsRequestError';
      error.code = response.error.code || 'ERR_NATS_REQUEST';
      error.data = response.error.details;
      if (subject === 'backend.identities.v1.authenticate' || subject === 'backend.identities.v1.claim') {
        error.statusCode = identityStatuses.get(error.code) || 500;
      }
      throw error;
    }

    return response?.data === undefined ? response : response.data;
  }

  async populateContext(payload) {
    if (!payload || payload.constructor !== Object || !this.contextHook) return payload;

    const context = await this.contextHook();
    return {
      ...payload,
      context: {
        ...context,
        ...payload.context,
      },
    };
  }

  getConnection() {
    if (!this.connection || this.connection.isClosed()) {
      throw new Error('NATS connection has not been initialized');
    }

    return this.connection;
  }

  async drain() {
    if (!this.connection) return;

    await this.connection.drain();
    this.connection = undefined;
  }

  async close() {
    if (!this.connection) return;

    await this.connection.close();
    this.connection = undefined;
  }
}
