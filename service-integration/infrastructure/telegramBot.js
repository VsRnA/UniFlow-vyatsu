const TELEGRAM_API_URL = 'https://api.telegram.org';
const POLL_TIMEOUT_SECONDS = 30;
const RETRY_DELAY_MS = 5000;

export default function startTelegramBot({ token, webAppUrl }) {
  if (!token) {
    console.info('Telegram /start handler is disabled because TELEGRAM_BOT_TOKEN is empty');
    return { close: async () => {} };
  }

  const controller = new AbortController();
  const polling = pollUpdates({ token, webAppUrl, signal: controller.signal });

  return {
    close: async () => {
      controller.abort();
      await polling;
    },
  };
}

async function pollUpdates({ token, webAppUrl, signal }) {
  let offset = 0;

  while (!signal.aborted) {
    try {
      const updates = await callTelegramApi(token, 'getUpdates', {
        offset,
        timeout: POLL_TIMEOUT_SECONDS,
        allowed_updates: ['message'],
      }, signal);

      for (const update of updates) {
        await handleUpdate({ token, webAppUrl, update });
        offset = update.update_id + 1;
      }
    } catch (error) {
      if (signal.aborted) return;
      console.error(`Telegram bot polling failed; retrying in ${RETRY_DELAY_MS / 1000}s:`, error.message);
      await delay(RETRY_DELAY_MS, signal);
    }
  }
}

async function handleUpdate({ token, webAppUrl, update }) {
  const message = update.message;
  if (message?.chat?.type !== 'private' || typeof message.text !== 'string') return;
  if (!/^\/start(?:@\w+)?(?:\s|$)/.test(message.text)) return;

  await callTelegramApi(token, 'sendMessage', {
    chat_id: message.chat.id,
    text: 'Откройте UniFlow:',
    reply_markup: {
      inline_keyboard: [[{
        text: 'Открыть UniFlow',
        web_app: { url: webAppUrl },
      }]],
    },
  });
}

async function callTelegramApi(token, method, payload, signal) {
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
    throw new Error(`Telegram API ${method} request failed`);
  }

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.ok) {
    throw new Error(`Telegram API ${method} returned HTTP ${response.status}`);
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
