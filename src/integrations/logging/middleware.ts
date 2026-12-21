import { createMiddleware } from "@tanstack/react-start";

import { logger, type LogFields } from "./logger";

const serializeError = (error: unknown): LogFields => {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  return { message: String(error) };
};

export const loggingMiddleware = createMiddleware().server(
  async ({ handlerType, next, pathname, request, serverFnMeta }) => {
    const startedAt = Date.now();
    const baseFields: LogFields = {
      method: request.method,
      pathname,
      handlerType,
      ...(serverFnMeta ? { serverFn: serverFnMeta.name } : {}),
    };

    try {
      const result = await next();

      logger.info("Request completed", {
        ...baseFields,
        status: result.response.status,
        durationMs: Date.now() - startedAt,
      });

      return result;
    } catch (error) {
      logger.error("Request failed", {
        ...baseFields,
        durationMs: Date.now() - startedAt,
        error: serializeError(error),
      });

      throw error;
    }
  },
);
