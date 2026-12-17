import { createRoute } from "@tanstack/react-router";
import { describe, expect, it, vi } from "vite-plus/test";
import { page } from "vite-plus/test/browser/context";

import { createTestQueryClient, createTestRouter, renderWithRouter } from "#/test/router-utils";

import { logoutMutationServerFn } from "../services/functions";
import { LogoutButton } from "./logout-button";

vi.mock(
  "#/modules/auth/services/functions",
  () => import("#/modules/auth/services/mocks/functions"),
);

function createLogoutRouter() {
  return createTestRouter(
    (rootRoute) => [
      createRoute({
        getParentRoute: () => rootRoute,
        path: "/",
        component: LogoutButton,
      }),
      createRoute({
        getParentRoute: () => rootRoute,
        path: "/login",
        component: () => <h1>Login</h1>,
      }),
    ],
    "/",
  );
}

describe("LogoutButton", () => {
  it("logs out, clears cached data, and navigates to the login page", async () => {
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(["products"], [{ id: 1 }]);
    vi.mocked(logoutMutationServerFn).mockClear();

    const { router } = await renderWithRouter(createLogoutRouter(), { queryClient });

    await page.getByRole("button", { name: "Log out" }).click();

    await expect.element(page.getByRole("heading", { name: "Login" })).toBeInTheDocument();
    expect(logoutMutationServerFn).toHaveBeenCalledOnce();
    expect(router.state.location.pathname).toBe("/login");
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
  });

  it("stays on the page and keeps cached data when logout fails", async () => {
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(["products"], [{ id: 1 }]);

    let rejectLogout!: (error: Error) => void;
    vi.mocked(logoutMutationServerFn).mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          rejectLogout = reject;
        }),
    );

    const { router } = await renderWithRouter(createLogoutRouter(), { queryClient });

    const logoutButton = page.getByRole("button", { name: "Log out" });
    await logoutButton.click();
    await expect.element(logoutButton).toBeDisabled();

    rejectLogout(new Error("Logout failed"));
    await expect.element(logoutButton).toBeEnabled();

    expect(router.state.location.pathname).toBe("/");
    expect(queryClient.getQueryData(["products"])).toEqual([{ id: 1 }]);
  });
});
