import { EventEmitter } from 'node:events';
import nats from '#infrastructure/nats.js';

const local = new EventEmitter();

function subject({ groupId, userId }) {
  return `backend.notices.v1.changed.${groupId}.${userId}`;
}

export function signalNotices(recipient) {
  const topic = subject(recipient);
  if (!nats) {
    local.emit(topic);
    return;
  }
  // No message body or request context is needed for invalidation.
  nats.publish(topic, null).catch(() => {
    local.emit(topic);
    console.error('Notice stream publication failed');
  });
}

export function openNoticeStream(res, recipient) {
  if (res.destroyed) return;
  const topic = subject(recipient);
  res.set({
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-store, no-transform',
    'X-Accel-Buffering': 'no',
  });

  function send(frame) {
    if (!res.destroyed && !res.writableEnded && !res.write(frame)) res.end();
  }
  const refresh = () => send('data: refresh\n\n');
  local.on(topic, refresh);
  const unsubscribe = nats?.subscribe(topic, refresh);
  const heartbeat = setInterval(() => send(': keepalive\n\n'), 20000);
  // Recheck authentication and membership on the next connection.
  const expiry = setTimeout(() => res.end(), 120000);
  res.once('close', () => {
    clearInterval(heartbeat);
    clearTimeout(expiry);
    local.off(topic, refresh);
    unsubscribe?.();
  });
  refresh();
}
