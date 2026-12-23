export class IntegrationError extends Error {
  constructor(code, message, statusCode, data) {
    super(message);
    this.name = 'IntegrationError';
    this.code = code;
    this.statusCode = statusCode;
    this.data = data;
  }
}

export const invalidRequest = (message, data) => new IntegrationError('ERR_VALIDATION', message, 400, data);
export const unauthorized = () => new IntegrationError('ERR_UNAUTHORIZED', 'Неверные учётные данные интеграции', 401);
export const forbidden = () => new IntegrationError('ERR_FORBIDDEN', 'Операция недоступна клиенту интеграции', 403);
export const conflict = (message, data) => new IntegrationError('ERR_CONFLICT', message, 409, data);
export const notFound = () => new IntegrationError('ERR_NOT_FOUND', 'Загрузка не найдена', 404);
export const unavailable = () => new IntegrationError('ERR_UNAVAILABLE', 'Сервис данных временно недоступен', 503);
