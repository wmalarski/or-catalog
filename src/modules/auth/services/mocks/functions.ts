import { vi } from "vite-plus/test";

import { loginMutation } from "#/modules/auth/services/server";
import type { LoginArgs, LoginResponse } from "#/modules/auth/services/schema";

type LoginMutationServerFnResult = Omit<LoginResponse, "accessToken" | "refreshToken">;

export const loginMutationSeverFn = vi.fn<
  ({ data }: { data: LoginArgs }) => Promise<LoginMutationServerFnResult>
>(async ({ data }) => {
  const response = await loginMutation(data);
  const { accessToken: _accessToken, refreshToken: _refreshToken, ...rest } = response;

  return rest;
});

export const logoutMutationServerFn = vi.fn<() => Promise<void>>(async () => {});

export const isAuthenticatedServerFn = vi.fn<() => Promise<boolean>>(async () => false);
