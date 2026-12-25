const metrics = new Map();

export function recordRequest({ protocol, operation, statusCode, durationMs, errorCode }) {
  const key = `${protocol}:${operation}`;
  const metric = metrics.get(key) || {
    protocol,
    operation,
    requests: 0,
    errors: 0,
    timeouts: 0,
    durationMsTotal: 0,
    durationMsMax: 0,
  };

  metric.requests += 1;
  metric.durationMsTotal += durationMs;
  metric.durationMsMax = Math.max(metric.durationMsMax, durationMs);
  if (statusCode >= 400 || errorCode) metric.errors += 1;
  if (statusCode === 504 || errorCode === 'ERR_NATS_TIMEOUT') metric.timeouts += 1;
  metrics.set(key, metric);
}

export function getMetrics() {
  return {
    uptimeSeconds: Math.floor(process.uptime()),
    operations: [...metrics.values()].map((metric) => ({
      ...metric,
      durationMsAverage: metric.requests
        ? Number((metric.durationMsTotal / metric.requests).toFixed(2))
        : 0,
      durationMsTotal: Number(metric.durationMsTotal.toFixed(2)),
    })),
  };
}

export function writeRequestLog({ level = 'info', event, requestId, protocol, operation, statusCode, durationMs, errorCode }) {
  const write = level === 'error' ? console.error : console.log;
  write(JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    event,
    requestId,
    protocol,
    operation,
    statusCode,
    durationMs: Number(durationMs.toFixed(2)),
    ...(errorCode && { errorCode }),
  }));
}
