import { paraglideMiddleware } from "./integrations/paraglide/server.js";
import handler from "@tanstack/react-start/server-entry";

let serverMocksReady: Promise<void> | undefined;

if (import.meta.env.DEV) {
  serverMocksReady = import("./integrations/mocks/server-runtime").then(({ startMswServer }) => {
    startMswServer();
  });
}

export default {
  async fetch(req: Request): Promise<Response> {
    if (serverMocksReady) {
      await serverMocksReady;
    }

    // Pass the original request: TanStack Router handles URL localization via rewrite.
    return paraglideMiddleware(req, () => handler.fetch(req));
  },
};
