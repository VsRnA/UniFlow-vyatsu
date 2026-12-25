export default (sourceId, clientId) => {
  if (sourceId === clientId) return;

  const error = new Error('Источник данных не соответствует клиенту интеграции');
  error.code = 'ERR_FORBIDDEN';
  throw error;
};
