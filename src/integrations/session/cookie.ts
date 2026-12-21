import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";

const ACCESS_TOKEN_COOKIE = "accessToken";

const accessTokenCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
} as const;

export const getAccessToken = () => getCookie(ACCESS_TOKEN_COOKIE);

export const getAccessTokenOrThrow = () => {
  const accessToken = getAccessToken();

  if (!accessToken) {
    throw new Error("Unauthorized");
  }

  return accessToken;
};

export const setAccessToken = (accessToken: string) =>
  setCookie(ACCESS_TOKEN_COOKIE, accessToken, accessTokenCookieOptions);

export const deleteAccessToken = () => deleteCookie(ACCESS_TOKEN_COOKIE, accessTokenCookieOptions);
