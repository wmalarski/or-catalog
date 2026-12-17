import { createServerFn } from "@tanstack/react-start";
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import { loginSchema } from "./schema";
import { loginMutation } from "./server";

const authCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
} as const;

export const isAuthenticatedServerFn = createServerFn({ method: "GET" }).handler(async () => {
  return Boolean(getCookie("accessToken"));
});

export const loginMutationSeverFn = createServerFn({ method: "POST" })
  .validator(loginSchema)
  .handler(async ({ data }) => {
    const response = await loginMutation(data);
    const { accessToken, refreshToken: _refreshToken, ...rest } = response;

    setCookie("accessToken", accessToken, authCookieOptions);

    return rest;
  });

export const logoutMutationServerFn = createServerFn({ method: "POST" }).handler(async () => {
  deleteCookie("accessToken", authCookieOptions);
});
