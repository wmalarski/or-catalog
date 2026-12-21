import { createServerFn } from "@tanstack/react-start";

import { deleteAccessToken, getAccessToken, setAccessToken } from "#/integrations/session/cookie";
import { loginSchema } from "./schema";
import { loginMutation } from "./server";

export const isAuthenticatedServerFn = createServerFn({ method: "GET" }).handler(async () => {
  return Boolean(getAccessToken());
});

export const loginMutationSeverFn = createServerFn({ method: "POST" })
  .validator(loginSchema)
  .handler(async ({ data }) => {
    const response = await loginMutation(data);
    const { accessToken, refreshToken: _refreshToken, ...rest } = response;

    setAccessToken(accessToken);

    return rest;
  });

export const logoutMutationServerFn = createServerFn({ method: "POST" }).handler(async () => {
  deleteAccessToken();
});
