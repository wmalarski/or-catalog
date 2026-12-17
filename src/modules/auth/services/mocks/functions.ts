import { vi } from "vite-plus/test";

import { loginMutation } from "#/modules/auth/services/server";
import type { LoginArgs, LoginResponse } from "#/modules/auth/services/schema";

type LoginMutationServerFnResult = Omit<LoginResponse, "accessToken" | "refreshToken">;

/**
 * Browser-mode replacement for the TanStack Start server functions.
 *
 * The real handlers run on the server and call DummyJSON through
 * `fetchDummyJson`. In browser tests we run the same HTTP call in the browser
 * so MSW can intercept and mock it at the network layer.
 */
export const loginMutationSeverFn = vi.fn<
  ({ data }: { data: LoginArgs }) => Promise<LoginMutationServerFnResult>
>(async ({ data }) => {
  const response = await loginMutation(data);
  const { accessToken: _accessToken, refreshToken: _refreshToken, ...rest } = response;

  return rest;
});

export const logoutMutationServerFn = vi.fn<() => Promise<void>>(async () => {});

export const isAuthenticatedServerFn = vi.fn<() => Promise<boolean>>(async () => false);
