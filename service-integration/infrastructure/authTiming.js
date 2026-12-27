export default function startAuthTiming(response, operation, requestId, provider) {
  const startedAt = performance.now();
  return (statusCode) => {
    const durationMs = Math.round((performance.now() - startedAt) * 10) / 10;
    response.setHeader('Server-Timing', `auth;dur=${durationMs}`);
    console.info(JSON.stringify({
      event: 'auth.request.completed',
      requestId,
      operation,
      provider: ['max', 'telegram', 'vk'].includes(provider) ? provider : 'unknown',
      statusCode,
      durationMs,
    }));
  };
}
