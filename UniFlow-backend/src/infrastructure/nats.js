import { connect, JSONCodec } from 'nats';
import { performance } from 'node:perf_hooks';
import config from '#config/config.js';
import { contextHook as requestContextHook, requestContextStorage } from '#infrastructure/context.js';
import { recordRequest, writeRequestLog } from '#infrastructure/observability.js';

const codec = JSONCodec();

export class NatsGateway {
  #options;
  #connection;
  #subscriptions = [];
  #activeSubscriptions = new WeakMap();
  #contextHook;
  #logger;

  constructor({
    host,
    port = 4222,
    user,
    password,
    name = 'uniflow-backend',
    contextHook,
    logger = console,
  } = {}) {
    this.#options = {
      servers: `${host}:${port}`,
      user,
      pass: password,
      name,
      maxReconnectAttempts: -1,
      reconnectTimeWait: 1000,
      reconnectJitter: 250,
    };
    this.#contextHook = contextHook;
    this.#logger = logger;
  }

  get isConnected() {
    return this.#connection?.isClosed() === false;
  }

  async initConnection() {
    if (this.#connection && !this.#connection.isClosed()) return;
    const connection = await connect(this.#options);
    this.#connection = connection;
    connection.closed().then((error) => {
      if (error) this.#logger.error('NATS connection closed with error:', error);
      if (this.#connection === connection) {
        this.#connection = undefined;
        this.#activeSubscriptions = new WeakMap();
      }
    });
    this.#subscriptions.forEach((subscription) => this.#startSubscription(subscription));
  }

  async ping() {
    const connection = this.#requireConnection();
    return connection.rtt();
  }

  async close() {
    if (!this.#connection) return;
    await this.#connection.drain();
    this.#connection = undefined;
    this.#activeSubscriptions = new WeakMap();
  }

  async publish(subject, payload = {}, options = {}) {
    const connection = this.#requireConnection();
    connection.publish(subject, codec.encode(await this.#populateContext(payload)), options);
    await connection.flush();
  }

  async request(subject, payload = {}, { timeout = 30000, ...options } = {}) {
    const connection = this.#requireConnection();
    const requestPayload = await this.#populateContext(payload);
    const encodedPayload = codec.encode(requestPayload);
    const startedAt = performance.now();
    const requestId = requestContextStorage.getStore()?.requestId;
    let message;
    try {
      message = await connection.request(
        subject,
        encodedPayload,
        {
          timeout,
          ...options,
        },
      );
    } catch (cause) {
      const error = new Error(
        cause?.code === 'TIMEOUT'
          ? 'NATS request timed out'
          : 'NATS service is unavailable',
        { cause },
      );
      error.name = cause?.name || 'NatsRequestError';
      error.code = cause?.code === 'TIMEOUT' ? 'ERR_NATS_TIMEOUT' : 'ERR_NATS_UNAVAILABLE';
      error.data = { subject };
      const durationMs = performance.now() - startedAt;
      recordRequest({
        protocol: 'nats', operation: subject, statusCode: error.code === 'ERR_NATS_TIMEOUT' ? 504 : 503,
        durationMs, errorCode: error.code,
      });
      writeRequestLog({
        level: 'error', event: 'nats.request.failed', requestId, protocol: 'nats',
        operation: subject, statusCode: error.code === 'ERR_NATS_TIMEOUT' ? 504 : 503,
        durationMs, errorCode: error.code,
      });
      throw error;
    }
    const response = codec.decode(message.data);

    if (response?.error) {
      const error = new Error(response.error.message || 'NATS request failed');
      error.name = response.error.name || 'NatsRequestError';
      error.code = response.error.code || 'ERR_NATS_REQUEST';
      error.id = response.error.id;
      error.data = {
        subject,
        externalError: {
          id: response.error.id,
          details: response.error.details,
        },
      };
      const durationMs = performance.now() - startedAt;
      const statusCode = getErrorStatusCode(error.code);
      recordRequest({
        protocol: 'nats', operation: subject, statusCode, durationMs, errorCode: error.code,
      });
      writeRequestLog({
        level: 'error', event: 'nats.request.failed', requestId, protocol: 'nats',
        operation: subject, statusCode, durationMs, errorCode: error.code,
      });
      throw error;
    }

    const durationMs = performance.now() - startedAt;
    recordRequest({ protocol: 'nats', operation: subject, statusCode: 200, durationMs });
    writeRequestLog({
      event: 'nats.request.completed', requestId, protocol: 'nats',
      operation: subject, statusCode: 200, durationMs,
    });
    return response?.data === undefined ? response : response.data;
  }

  subscribe(subject, handler, { queueName, synchronous = false } = {}) {
    if (typeof handler !== 'function') throw new TypeError('NATS subscription handler must be a function');
    const subscription = {
      subject,
      handler,
      queueName,
      synchronous,
      active: true,
    };
    this.#subscriptions.push(subscription);
    if (this.#connection && !this.#connection.isClosed()) this.#startSubscription(subscription);

    return () => {
      subscription.active = false;
      this.#activeSubscriptions.get(subscription)?.unsubscribe();
      this.#activeSubscriptions.delete(subscription);
      this.#subscriptions = this.#subscriptions.filter((item) => item !== subscription);
    };
  }

  #startSubscription(subscription) {
    if (!subscription.active || this.#activeSubscriptions.has(subscription)) return;
    const { subject, queueName } = subscription;
    const options = queueName ? {
      queue: queueName,
    } : {};
    const incoming = this.#connection.subscribe(subject, options);
    this.#activeSubscriptions.set(subscription, incoming);
    (async () => {
      for await (const message of incoming) {
        const handle = async () => {
          const payload = message.data.length ? codec.decode(message.data) : undefined;
          const reply = message.reply
            ? (data, publishOptions) => this.publish(message.reply, data, publishOptions)
            : undefined;
          await subscription.handler({
            payload,
            subject: message.subject,
            reply,
            headers: message.headers?.toRecord() || {},
          });
        };

        if (subscription.synchronous) {
          await this.#handleSubscriptionError(handle, subject);
        } else {
          this.#handleSubscriptionError(handle, subject);
        }
      }
    })().catch((error) => this.#logger.error(`NATS subscription stopped for ${subject}:`, error));
  }

  async #handleSubscriptionError(handle, subject) {
    try {
      await handle();
    } catch (error) {
      this.#logger.error(`NATS subscription handler failed for ${subject}:`, error);
    }
  }

  async #populateContext(payload) {
    if (!payload || payload.constructor !== Object || !this.#contextHook) return payload;
    const context = await this.#contextHook();
    return {
      ...payload,
      context: {
        ...context,
        ...payload.context,
      },
    };
  }

  #requireConnection() {
    if (!this.#connection || this.#connection.isClosed()) {
      throw new Error('NATS is not connected; call initConnection() first');
    }
    return this.#connection;
  }
}

function getErrorStatusCode(code) {
  return {
    ERR_UNAUTHORIZED: 401,
    ERR_FORBIDDEN: 403,
    ERR_NOT_FOUND: 404,
    ERR_VALIDATION: 400,
    ERR_CONFLICT: 409,
    ERR_NATS_UNAVAILABLE: 503,
    ERR_NATS_TIMEOUT: 504,
  }[code] || 500;
}

const nats = config.nats.host ? new NatsGateway({
  ...config.nats,
  contextHook: requestContextHook,
}) : undefined;

export default nats;
