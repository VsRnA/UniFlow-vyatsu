import config from '../../config/config.js';

const baseUrl = 'http://100.72.111.38:8112/api/v1/study';
const messages = {
  403: 'Обработка этого формата выключена',
  404: 'Материал или задание не найдено',
  409: 'Конфликт запроса или превышен лимит материалов',
  413: 'Превышен допустимый размер файла',
  415: 'Формат файла не поддерживается',
  422: 'Проверьте формат и содержимое материалов',
  429: 'Слишком много заданий. Попробуйте позже',
  503: 'Сервис конспектов временно недоступен',
};

function failure(status) {
  const statusCode = messages[status] ? status : 503;
  return Object.assign(new Error(messages[statusCode]), { statusCode, code: 'ERR_STUDY' });
}

export async function requestStudy(userId, path, options = {}) {
  if (!config.studyToken || userId == null) throw failure(503);
  let response;
  try {
    response = await fetch(baseUrl + path, {
      ...options,
      redirect: 'error',
      headers: {
        ...options.headers,
        Authorization: `Bearer ${config.studyToken}`,
        'X-UniFlow-User-ID': String(userId),
      },
      signal: AbortSignal.timeout(options.duplex ? 900_000 : 25_000),
    });
    if (response.ok) return await response.json();
    await response.body?.cancel();
  } catch {
    throw failure(503);
  }
  throw failure(response.status);
}
