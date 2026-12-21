import { createCsrfMiddleware, createStart } from "@tanstack/react-start";

import { loggingMiddleware } from "#/integrations/logging/middleware";

const csrfMiddleware = createCsrfMiddleware({
  filter: ({ handlerType }) => handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
  requestMiddleware: [loggingMiddleware, csrfMiddleware],
}));
