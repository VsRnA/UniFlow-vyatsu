const MAX_API_URL = 'https://platform-api2.max.ru';
const POLL_TIMEOUT_SECONDS = 30;
const RETRY_DELAY_MS = 5000;

export default function startMaxBot({ token, webAppUrl }) {
  if (!token) {
    console.info('MAX /start handler is disabled because MAX_BOT_TOKEN is empty');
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
  let marker;
  while (!signal.aborted) {
    try {
      const query = new URLSearchParams({ timeout: String(POLL_TIMEOUT_SECONDS), limit: '100' });
      if (marker !== undefined) query.set('marker', String(marker));
      const result = await callMaxApi(token, 'GET', `/updates?${query}`, undefined, signal);
      for (const update of result.updates ?? []) {
        await handleUpdate({ token, webAppUrl, update });
      }
      if (result.marker !== undefined) marker = result.marker;
    } catch (error) {
      if (signal.aborted) return;
      console.error(`MAX bot polling failed; retrying in ${RETRY_DELAY_MS / 1000}s:`, error.message);
      await delay(RETRY_DELAY_MS, signal);
    }
  }
}

async function handleUpdate({ token, webAppUrl, update }) {
  const isStart = update.update_type === 'bot_started'
    || (update.update_type === 'message_created' && /^\/start(?:\s|$)/.test(update.message?.body?.text ?? ''));
  if (!isStart || !update.chat_id) return;

  await callMaxApi(token, 'POST', `/messages?chat_id=${encodeURIComponent(update.chat_id)}`, {
    text: 'Откройте UniFlow:',
    attachments: [{
      type: 'inline_keyboard',
      payload: { buttons: [[{ type: 'open_app', text: 'Открыть UniFlow', web_app: webAppUrl }]] },
    }],
  });
}

async function callMaxApi(token, method, path, payload, signal) {
  let response;
  try {
    response = await fetch(`${MAX_API_URL}${path}`, {
      method,
      headers: { Authorization: token, ...(payload ? { 'content-type': 'application/json' } : {}) },
      ...(payload ? { body: JSON.stringify(payload) } : {}),
      ...(signal ? { signal } : {}),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error(`MAX API ${method} request failed`);
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success === false) {
    throw new Error(`MAX API ${method} returned HTTP ${response.status}`);
  }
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
