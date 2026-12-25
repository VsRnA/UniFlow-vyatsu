export default class Gateway {
  static async handler({ route, request, validate }) {
    const commonRequest = {
      payload: {},
      params: {},
      query: {},
      context: {},
      ...request,
    };

    try {
      const data = await route.handler(validate ? validate(commonRequest) : commonRequest);
      return {
        data,
        statusCode: route.statusCode || 200,
      };
    } catch (err) {
      const { error, statusCode } = Gateway.errorHandler(err);
      return {
        error,
        statusCode,
      };
    }
  }

  static errorHandler(err) {
    const upstreamStatus = {
      ERR_FORBIDDEN: 403, ERR_NOT_FOUND: 404, ERR_VALIDATION: 400, ERR_CONFLICT: 409,
      ERR_NATS_UNAVAILABLE: 503, ERR_NATS_TIMEOUT: 504,
    }[err.code];
    if (err.data?.subject && upstreamStatus) {
      return { statusCode: upstreamStatus, error: { code: err.code, message: err.message } };
    }
    if (err.statusCode && err.code) {
      const error = {
        code: err.code,
        message: err.message,
      };

      if (err.data && Object.keys(err.data).length > 0) {
        error.data = err.data;
      }

      return {
        statusCode: err.statusCode,
        error,
      };
    }

    return {
      statusCode: 500,
      error: {
        code: 'ERR_INTERNAL',
        message: process.env.NODE_ENV === 'development'
          ? err.message || 'Внутренняя ошибка сервера'
          : 'Внутренняя ошибка сервера',
      },
    };
  }
}
