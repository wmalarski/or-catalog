import { createMiddleware } from "@tanstack/react-start";

import { getAccessTokenOrThrow } from "./cookie";

export const authMiddleware = createMiddleware({ type: "function" }).server(async ({ next }) => {
  getAccessTokenOrThrow();

  return next();
});
