import { paraglideMiddleware } from "./integrations/paraglide/server.js";
import handler from "@tanstack/react-start/server-entry";

export default {
  async fetch(req: Request): Promise<Response> {
    // Pass the original request: TanStack Router handles URL localization via rewrite.
    return paraglideMiddleware(req, () => handler.fetch(req));
  },
};
