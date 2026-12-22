---
name: Testing
description: How to write and run tests in the or-catalog app. Use when adding or updating tests, debugging test failures, or working with Vitest browser mode, MSW mocks, router test helpers, or accessibility checks.
---

Tests are component integration tests run with Vitest in browser mode using Playwright (headless Chromium).

## Running tests

```bash
vp test
vp test watch
```

Install the matching Chromium build before running browser tests on a new machine:

```bash
vp exec playwright install chromium
```

`vp test` runs the suite configured in `vite.config.ts`: files matching `src/**/*.{test,spec}.{ts,tsx}`, setup file `src/test/setup.ts`, and the Playwright Chromium browser provider.

## Mocking dummyjson with MSW

Development and test requests to `https://dummyjson.com` are mocked with
[Mock Service Worker](https://mswjs.io/) so the catalog works offline and with
deterministic data.

- `src/modules/auth/services/mocks/` — login handler.
- `src/modules/categories/services/mocks/` — category handlers and mock category data.
- `src/modules/product/services/mocks/` — product handlers and in-memory mock product dataset (24 products across 8 categories).
- `src/integrations/mocks/handlers.ts` — aggregates the module handlers.
- `src/integrations/mocks/browser.ts` — browser worker setup, started from `src/client.tsx` and `src/test/setup.ts`.
- `src/integrations/mocks/utils.ts` — shared dummyjson origin and request parsing helpers.

Mocking is enabled only in development builds; production calls the real API.
Any non-empty username and password works on the login form, and product
create/update/delete operations update the in-memory dataset for the current
dev session. Tests use the same browser worker from `src/test/setup.ts`; use
MSW's per-test handler overrides where needed.

## Test setup

- `src/test/setup.ts` starts the MSW browser worker in `beforeAll`, resets handlers after each test, and stops the worker in `afterAll`. It also imports `src/styles.css` so styles are available in browser tests.
- Network requests are mocked by MSW; module handlers and fixture data live in `src/modules/<module>/services/mocks/` and are aggregated in `src/integrations/mocks/handlers.ts`.
- `src/test/router-utils.tsx` provides helpers for rendering components with a TanStack Router memory history and TanStack Query client:
  - `createTestQueryClient()` — query client with retries disabled.
  - `createTestRouter(routes, initialLocation?)` — builds a router with memory history.
  - `createTestRootRoute()` — minimal root route rendering `<Outlet />`.
  - `renderWithRouter(router, options?)` — renders with `QueryClientProvider`, `Toaster`, and `RouterProvider`; use the returned `router` and `queryClient` in assertions or mutations.
- `src/test/a11y.ts` provides `runAccessibilityChecks` and `expectNoAccessibilityViolations` using axe-core.

## Conventions

- Place tests beside the component or module they exercise as `*.test.tsx`.
- Use `it` (not `test`), and do not leave focused or disabled tests; lint enforces this for test files.
- Use `vite-plus/test` for Vitest imports, for example `import { expect, it } from "vite-plus/test"`.
- Use the `renderWithRouter` helper for components that need routing or query context, and seed or override MSW handlers for API-dependent tests.
- Prefer accessibility assertions with the `src/test/a11y.ts` helpers when testing UI.
- Run `vp test` and `vp check` after test changes.
