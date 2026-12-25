import config from '../../../config/config.js';

const ASSISTANT_CHAT_URL = 'http://100.72.111.38:8103/api/v1/assistant/chat';

export default async ({ payload }) => {
  let response;
  try {
    response = await fetch(ASSISTANT_CHAT_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.assistantChatToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(25_000),
    });
    if (response.ok) return await response.json();
  } catch {
    throw unavailable(503);
  }

  throw unavailable(response.status === 429 ? 429 : 503);
};

function unavailable(statusCode) {
  const limited = statusCode === 429;
  const error = new Error(limited ? 'Слишком много запросов к помощнику' : 'Сервис помощника временно недоступен');
  error.statusCode = statusCode;
  error.code = limited ? 'ERR_RATE_LIMITED' : 'ERR_UNAVAILABLE';
  return error;
}
