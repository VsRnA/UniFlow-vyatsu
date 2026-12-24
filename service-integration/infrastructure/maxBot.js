import { readFileSync } from 'node:fs';
import { request } from 'node:https';
import { getCACertificates } from 'node:tls';

const maxCa = [
  ...getCACertificates('default'),
  readFileSync(new URL('./russian-trusted-root.pem', import.meta.url), 'utf8'),
];
const MAX_API_URL = 'https://platform-api2.max.ru';
const POLL_TIMEOUT_SECONDS = 30;
const RETRY_DELAY_MS = 5000;

export default function startMaxBot({ token }) {
  if (!token) {
    console.info('MAX /start handler is disabled because MAX_BOT_TOKEN is empty');
    return { close: async () => {} };
  }

  const controller = new AbortController();
  const polling = pollUpdates({ token, signal: controller.signal });
  return {
    close: async () => {
      controller.abort();
      await polling;
    },
  };
}

async function pollUpdates({ token, signal }) {
  let marker;
  while (!signal.aborted) {
    try {
      const query = new URLSearchParams({ timeout: String(POLL_TIMEOUT_SECONDS), limit: '100' });
      if (marker != null) query.set('marker', String(marker));
      const result = await callMaxApi(token, 'GET', `/updates?${query}`, undefined, signal);
      for (const update of result.updates ?? []) {
        await handleUpdate({ token, update, signal });
      }
      if (result.marker != null) marker = result.marker;
    } catch (error) {
      if (signal.aborted) return;
      console.error(`MAX bot polling failed; retrying in ${RETRY_DELAY_MS / 1000}s:`, error.code ?? error.message);
      await delay(RETRY_DELAY_MS, signal);
    }
  }
}

async function handleUpdate({ token, update, signal }) {
  let chatId;
  if (update.update_type === 'bot_started') {
    chatId = update.chat_id;
  } else if (update.update_type === 'message_created') {
    const { message } = update;
    if (message?.recipient?.chat_type !== 'dialog' || message.sender?.is_bot) return;
    if (!/^\/start(?:\s|$)/.test(message.body?.text ?? '')) return;
    chatId = message.recipient.chat_id;
  }
  if (chatId == null) return;

  await callMaxApi(token, 'POST', `/messages?chat_id=${encodeURIComponent(chatId)}`, {
    text: 'Откройте UniFlow:',
    attachments: [{
      type: 'inline_keyboard',
      payload: { buttons: [[{ type: 'open_app', text: 'Открыть UniFlow' }]] },
    }],
  }, signal);
}

async function callMaxApi(token, method, path, payload, signal) {
  const response = await new Promise((resolve, reject) => {
    const req = request(MAX_API_URL + path, {
      method,
      signal,
      ca: maxCa,
      headers: { Authorization: token, 'Content-Type': 'application/json' },
    }, resolve);
    req.on('error', reject);
    req.setTimeout(45000, () => req.destroy(new Error('MAX API timeout')));
    req.end(JSON.stringify(payload));
  });

  let body = '';
  response.setEncoding('utf8');
  for await (const chunk of response) body += chunk;
  if (response.statusCode !== 200) {
    throw new Error(`MAX API ${method} returned HTTP ${response.statusCode}`);
  }
  const result = JSON.parse(body);
  if (result.success === false) throw new Error(`MAX API ${method} failed: ${result.code}`);
  return result;
}

function delay(milliseconds, signal) {
  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', finish);
      resolve();
    };
    const timer = setTimeout(finish, milliseconds);
    if (signal.aborted) finish();
    else signal.addEventListener('abort', finish, { once: true });
  });
}
