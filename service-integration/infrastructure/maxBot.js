import { readFileSync } from 'node:fs';
import { request } from 'node:https';
import { getCACertificates } from 'node:tls';
import { welcomeHtml } from './botWelcome.js';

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
  const { signal } = controller;
  const setup = callMaxApi(token, 'PATCH', '/me/commands', {
    commands: [
      { name: 'start', description: 'Открыть UniFlow' },
      { name: 'help', description: 'Как запустить мини-приложение' },
    ],
  }, signal).catch((error) => {
    if (!signal.aborted) console.error('MAX command registration failed:', error.message);
  });
  const polling = pollUpdates({ token, signal });
  return {
    close: async () => {
      controller.abort();
      await Promise.all([polling, setup]);
    },
  };
}

async function pollUpdates({ token, signal }) {
  let marker;
  let bot;
  while (!signal.aborted) {
    try {
      if (!bot) {
        const profile = await callMaxApi(token, 'GET', '/me', undefined, signal);
        if (!profile.username) throw new Error('MAX /me returned no bot username for open_app');
        bot = profile;
      }
      const query = new URLSearchParams({ timeout: String(POLL_TIMEOUT_SECONDS), limit: '100' });
      if (marker != null) query.set('marker', String(marker));
      const result = await callMaxApi(token, 'GET', `/updates?${query}`, undefined, signal);
      for (const update of result.updates ?? []) {
        try {
          await handleUpdate({ token, bot, update, signal });
        } catch (error) {
          if (![400, 403, 404].includes(error.status)) throw error;
          console.error('MAX rejected start reply:', error.message);
        }
      }
      if (result.marker != null) marker = result.marker;
    } catch (error) {
      if (signal.aborted) return;
      console.error(`MAX bot polling failed; retrying in ${RETRY_DELAY_MS / 1000}s:`, error.code ?? error.message);
      await delay(RETRY_DELAY_MS, signal);
    }
  }
}

async function handleUpdate({ token, bot, update, signal }) {
  let userId;
  if (update.update_type === 'bot_started') {
    userId = update.user?.user_id;
  } else if (update.update_type === 'message_created') {
    const { message } = update;
    if (message?.recipient?.chat_type !== 'dialog' || message.sender?.is_bot) return;
    if (typeof message.body?.text !== 'string') return;
    userId = message.sender?.user_id;
  }
  if (userId == null) return;

  await callMaxApi(token, 'POST', `/messages?user_id=${encodeURIComponent(userId)}`, {
    text: welcomeHtml,
    format: 'html',
    attachments: [{
      type: 'inline_keyboard',
      payload: {
        buttons: [[{
          type: 'open_app',
          text: 'Открыть UniFlow',
          web_app: bot.username,
          contact_id: bot.user_id,
        }]],
      },
    }],
  }, signal);
}

export async function callMaxApi(token, method, path, payload, signal) {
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
    let detail = '';
    try {
      const { code, message } = JSON.parse(body);
      detail = [code, message].filter(Boolean).join(' ').replaceAll(token, '[redacted]')
        .replace(/[\r\n]/g, ' ').slice(0, 250);
    } catch {
      // Proxies can return HTML instead of a MAX error.
    }
    const error = new Error(`MAX API ${method} returned HTTP ${response.statusCode} ${detail}`);
    error.status = response.statusCode;
    throw error;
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
