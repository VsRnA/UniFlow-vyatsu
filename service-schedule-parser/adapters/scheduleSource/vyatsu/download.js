import { setTimeout as sleep } from 'node:timers/promises';
import { increment } from '#infrastructure/metrics.js';

async function readResponseBytes(response, maxSize) {
  if (!response.body) throw new Error('VyatSU response has no content');

  const reader = response.body.getReader();
  const chunks = [];
  let totalSize = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalSize += value.length;
      if (totalSize > maxSize) {
        await reader.cancel();
        throw new Error(`VyatSU response exceeds the ${Math.floor(maxSize / 1024 / 1024)} MB limit`);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalSize);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}

const temporaryCodes = new Set(['ECONNRESET', 'ETIMEDOUT', 'EAI_AGAIN', 'UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_SOCKET', 'UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT']);

function retryDelay(value, attempt) {
  const fallback = 1000 * (2 ** attempt);
  if (!value) return fallback;
  const ms = /^\d+$/.test(value) ? Number(value) * 1000 : Date.parse(value) - Date.now();
  return Number.isFinite(ms) ? Math.max(ms, fallback) : fallback;
}

// Reserve part of the 60 s NATS deadline for PDF decoding and serialization.
export async function download(url, maxSize, timeout, { request = fetch, wait = sleep } = {}) {
  const deadline = Date.now() + 45000;
  for (let attempt = 0; ; attempt += 1) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) throw new DOMException('Download deadline exceeded', 'TimeoutError');
    const signal = AbortSignal.timeout(Math.min(timeout, remaining));
    let retryAfter;
    try {
      const response = await request(url, {
        headers: { 'user-agent': 'UniFlow-Schedule-Parser/1.0' },
        signal, redirect: 'error',
      });
      if (!response.ok) {
        retryAfter = response.headers.get('retry-after');
        await response.body?.cancel();
        const error = new Error(`VyatSU returned HTTP ${response.status}`);
        error.retryable = [408, 429, 502, 503, 504].includes(response.status);
        throw error;
      }
      if (Number(response.headers.get('content-length')) > maxSize) {
        await response.body?.cancel();
        throw new Error('VyatSU response exceeds the size limit');
      }
      return await readResponseBytes(response, maxSize);
    } catch (error) {
      const reason = signal.aborted ? signal.reason : error;
      const transient = reason.retryable || reason.name === 'TimeoutError'
        || temporaryCodes.has(reason.cause?.code ?? reason.code);
      const delay = retryDelay(retryAfter, attempt);
      if (!transient || attempt >= 2 || Date.now() + delay >= deadline) {
        // A later batch must not bypass an explicit server cooldown.
        if (transient && reason.name !== 'TimeoutError') reason.retryable = !retryAfter;
        throw reason;
      }
      increment('retries');
      await wait(delay);
    }
  }
}
