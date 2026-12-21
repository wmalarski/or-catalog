import { createRoute } from "@tanstack/react-router";
import { http, HttpResponse } from "msw/http";
import { describe, expect, it, vi } from "vite-plus/test";
import { page } from "vite-plus/test/browser/context";

import { DUMMY_JSON_ORIGIN } from "#/integrations/mocks/utils";
import { worker } from "#/integrations/mocks/browser";
import { expectNoAccessibilityViolations } from "#/test/a11y";
import { createTestRouter, renderWithRouter } from "#/test/router-utils";

import { LoginForm } from "./login-form";

vi.mock(
  "#/modules/auth/services/functions",
  () => import("#/modules/auth/services/mocks/functions"),
);

const LOGIN_FAILED_PATTERN = /Login failed/;

function createLoginRouter() {
  return createTestRouter(
    (rootRoute) => [
      createRoute({
        getParentRoute: () => rootRoute,
        path: "/login",
        component: () => (
          <main>
            <LoginForm />
          </main>
        ),
      }),
      createRoute({
        getParentRoute: () => rootRoute,
        path: "/",
        component: () => <h1>Home</h1>,
      }),
    ],
    "/login",
  );
}

describe("LoginForm", () => {
  it("renders the login fields", async () => {
    await renderWithRouter(createLoginRouter());

    await expect.element(page.getByLabelText("Username")).toBeInTheDocument();
    await expect.element(page.getByLabelText("Password")).toBeInTheDocument();
    await expect.element(page.getByRole("button", { name: "Log in" })).toBeInTheDocument();

    await expectNoAccessibilityViolations();
  });

  it("logs in through the mocked API and navigates home", async () => {
    const { router } = await renderWithRouter(createLoginRouter());

    await page.getByLabelText("Username").fill("emilys");
    await page.getByLabelText("Password").fill("secret");
    await page.getByRole("button", { name: "Log in" }).click();

    await expect.element(page.getByRole("heading", { name: "Home" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/");
  });

  it("shows the API error and keeps the username when login fails", async () => {
    worker.use(
      http.post(`${DUMMY_JSON_ORIGIN}/auth/login`, () =>
        HttpResponse.json({ message: "Invalid credentials" }, { status: 401 }),
      ),
    );

    const { router } = await renderWithRouter(createLoginRouter());

    await page.getByLabelText("Username").fill("emilys");
    await page.getByLabelText("Password").fill("wrong");
    await page.getByRole("button", { name: "Log in" }).click();

    await expect.element(page.getByRole("alert")).toMatchTextContent(LOGIN_FAILED_PATTERN);
    await expect.element(page.getByLabelText("Username")).toHaveValue("emilys");
    expect(router.state.location.pathname).toBe("/login");
  });
});
