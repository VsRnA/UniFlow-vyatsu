import config from '../../../config/config.js';

const ASSISTANT_CHAT_URL = 'http://100.72.111.38:8103/api/v1/assistant/chat';

export default async ({ payload }) => {
  try {
    const response = await fetch(ASSISTANT_CHAT_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.assistantChatToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(25_000),
    });
    const data = await response.json();
    return { statusCode: response.status, data };
  } catch {
    return {
      statusCode: 503,
      data: { error: { code: 'ERR_UNAVAILABLE', message: 'Сервис помощника временно недоступен' } },
    };
  }
};
