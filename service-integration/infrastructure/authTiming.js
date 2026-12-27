export default function startAuthTiming(response, operation, requestId) {
  const startedAt = performance.now();
  return (statusCode) => {
    const durationMs = Math.round((performance.now() - startedAt) * 10) / 10;
    response.setHeader('Server-Timing', `auth;dur=${durationMs}`);
    console.info(JSON.stringify({
      event: 'auth.request.completed',
      requestId,
      operation,
      statusCode,
      durationMs,
    }));
  };
}
