import { welcomeHtml } from './botWelcome.js';

const TELEGRAM_API_URL = 'https://api.telegram.org';
const POLL_TIMEOUT_SECONDS = 30;
const RETRY_DELAY_MS = 5000;

export default function startTelegramBot({ token, webAppUrl }) {
  if (!token) {
    console.info('Telegram /start handler is disabled because TELEGRAM_BOT_TOKEN is empty');
    return { close: async () => {} };
  }

  const controller = new AbortController();
  const { signal } = controller;
  const polling = pollUpdates({ token, webAppUrl, signal });
  const menu = callTelegramApi(token, 'setChatMenuButton', {
    menu_button: { type: 'web_app', text: 'Открыть UniFlow', web_app: { url: webAppUrl } },
  }, signal);
  const commands = callTelegramApi(token, 'setMyCommands', {
    scope: { type: 'all_private_chats' },
    commands: [
      { command: 'start', description: 'Открыть UniFlow' },
      { command: 'help', description: 'Как запустить мини-приложение' },
    ],
  }, signal);
  const setup = Promise.allSettled([menu, commands]).then((results) => {
    for (const result of results) {
      if (!signal.aborted && result.status === 'rejected') console.error(result.reason.message);
    }
  });
  return {
    close: async () => {
      controller.abort();
      await Promise.all([polling, setup]);
    },
  };
}

async function pollUpdates({ token, webAppUrl, signal }) {
  let offset = 0;
  let webhookRemoved = false;

  while (!signal.aborted) {
    try {
      if (!webhookRemoved) {
        await callTelegramApi(token, 'deleteWebhook', { drop_pending_updates: false }, signal);
        webhookRemoved = true;
      }

      const updates = await callTelegramApi(token, 'getUpdates', {
        offset,
        timeout: POLL_TIMEOUT_SECONDS,
        allowed_updates: ['message'],
      }, signal);

      for (const update of updates) {
        try {
          await handleUpdate({ token, webAppUrl, update, signal });
        } catch (error) {
          if (![400, 403, 404].includes(error.status)) throw error;
          console.error('Telegram rejected launch reply:', error.message);
        }
        offset = update.update_id + 1;
      }
    } catch (error) {
      if (signal.aborted) return;
      console.error(`Telegram bot polling failed; retrying in ${RETRY_DELAY_MS / 1000}s:`, error.message);
      await delay(RETRY_DELAY_MS, signal);
    }
  }
}

async function handleUpdate({ token, webAppUrl, update, signal }) {
  const message = update.message;
  if (message?.chat?.type !== 'private' || message.from?.is_bot || typeof message.text !== 'string') return;

  await callTelegramApi(token, 'sendMessage', {
    chat_id: message.chat.id,
    text: welcomeHtml,
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [[{
        text: 'Открыть UniFlow',
        style: 'primary',
        web_app: { url: webAppUrl },
      }]],
    },
  }, signal);
}

export async function callTelegramApi(token, method, payload, signal) {
  let response;
  try {
    response = await fetch(`${TELEGRAM_API_URL}/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      ...(signal ? { signal } : {}),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    const reason = error.cause?.code ?? error.code ?? error.message;
    throw new Error(`Telegram API ${method} request failed: ${reason}`);
  }

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.ok) {
    const description = typeof result?.description === 'string'
      ? `: ${result.description.replace(/[\r\n]/g, ' ').slice(0, 250)}`
      : '';
    const error = new Error(`Telegram API ${method} returned HTTP ${response.status}${description}`);
    error.status = response.status;
    throw error;
  }
  return result.result;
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
