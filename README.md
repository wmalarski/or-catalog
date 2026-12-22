# Getting Started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Demo credentials (DummyJSON):

- Username: `emilys`
- Password: `emilyspass`

## Scripts

| Command              | Purpose                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| `npm run dev`        | Start the Vite+ dev server on port 3000 (includes MSW mocking in dev).                            |
| `npm run build`      | Build for production and regenerate the TanStack Router route tree.                               |
| `npm run preview`    | Preview the production build.                                                                     |
| `npm test`           | Run Vitest browser tests once (`vp test`).                                                        |
| `npm run test:watch` | Run tests in watch mode (`vp test watch`).                                                        |
| `npm run knip`       | Check for unused files, exports, and dependencies.                                                |
| `vp check`           | Format, lint, and type-check the project (also available as `npm run prepare` is for setup only). |
| `vp check --fix`     | Fix formatting/lint issues.                                                                       |

# Stack And Tooling Decisions

- **Framework:** React 19 with TanStack Start (SSR + server functions) on Vite+.
- **Routing:** TanStack Router with file-based routes and automatic code splitting.
- **Server data:** TanStack Start `createServerFn` functions exposed to the client through TanStack Query options.
- **Validation:** Valibot schemas for forms, server function payloads, URL search params, and API responses.
- **Styling:** Tailwind CSS v4 and Base UI/shadcn primitives.
- **Local state:** URL search params for view state, TanStack Query for server state, and XState Store for session-local product overrides.
- **i18n:** Paraglide JS (`@inlang/paraglide-js`) with generated message modules.
- **Testing:** Vitest browser mode with Playwright (Chromium) and MSW.
- **Toolchain:** Vite+ (`vp`) provides build, test, formatting (Oxfmt), linting (Oxlint with ESLint-compatible plugins), and git hooks via `staged: { "*": "vp check --fix" }`. Oxlint/Oxfmt replace standalone ESLint/Prettier configuration; lint rules are defined in `vite.config.ts` (including React, TypeScript, accessibility, import, promise, Vitest, `e18e` performance). `knip.json` is configured for unused-code checks.

# Architecture

Features are grouped by domain module. Each module owns its schemas, queries/mutations, server calls, UI, and test mocks. Cross-cutting infrastructure lives in `src/integrations`; reusable visual primitives live in `src/components`. The app uses TanStack Start as a full-stack React 19 framework. Server functions run on the server, so the DummyJSON access token never needs to reach browser JavaScript. Code splitting is enabled with `autoCodeSplitting: true` in `tsr.config.json`.

## Authorization

The access token is stored in an **httpOnly, `secure`, `sameSite=lax` cookie** (set server-side via TanStack Start cookie helpers), not in `localStorage` or client state. httpOnly cookies are inaccessible to client JavaScript, reducing XSS token exfiltration risk; `sameSite=lax` reduces cross-site request exposure.

## Design System

The design system is documented in `src/components/AGENTS.md` and built with shadcn/ui on top of **Base UI** (`@base-ui/react`), configured in `components.json`.

## Data Layer

TanStack Query manages server state. Each domain's `services/options.ts` exposes query/mutation options consumed by components.

- No custom overrides are configured, so TanStack Query defaults apply (refetch on focus/reconnect when stale, default retry behavior outside tests).
- Mutations refresh affected data after success by invalidating `["products"]` queries. Categories have default staleness.
- On logout, `queryClient.clear()` drops cached data so another session does not see prior results.
- DummyJSON has no documented price-range filter, so `minPrice`/`maxPrice` are applied **server-side** in `services/server.ts` (`filterResponse`) on the response before it is returned through the server function. It also may return non-title matches for search, so title matching is re-checked there as well.
- Category and text search are combined **server-side** by querying the category endpoint from `services/server.ts` and filtering title matches in `filterResponse` before returning the result.
- Because that server-side filtering happens after DummyJSON has already paginated its response, `data.total` is the unfiltered DummyJSON total. Price/title-filtered subsets can therefore show empty pages or pagination counts that reflect the raw server result set rather than the filtered result set.
- Locally created products are merged and filtered in the browser (`matchesCreatedProductFilters`) on the first page only, and `sortProductItems` re-sorts the combined fetched/created page in the browser; fetched pages themselves are sorted by DummyJSON via query params.

## State Management

State is split by ownership:

- **View state:** filters, search, sort, and pagination are URL query params, not React state. Debounced title search (`useDebounce`, 300 ms) updates the URL and resets `skip` to 0.
- **Session-local product writes:** DummyJSON's add/update/delete endpoints simulate responses without persisting changes. `src/modules/product/contexts/optimistic-product-store.tsx` implements an XState Store:
  - `productCreated` — appends locally created products, merged into the first listing page.
  - `productUpdated` — records partial field overrides by product id and updates locally created products directly.
  - `productRemoved` — records removed fetched ids and deletes locally created products.
- Created products receive the id returned by the simulated create request. Editing a created product updates the store without calling the update endpoint; deleting it removes it locally without calling the delete endpoint. Fetched products still call update/delete endpoints first, then apply the local override/removal after success.

## Testing

Tests use Vite+'s Vitest integration in browser mode (`vite-plus/test/browser-playwright`, Chromium, headless) with `vitest-browser-react` and `src/test/setup.ts`. Server functions are mocked via `vi.mock` to module-local mock implementations (`src/modules/*/services/mocks/functions.ts`), while those mocks call the real `services/server.ts` fetchers so requests still flow through MSW-driven DummyJSON behavior.

### Improvements

I would add Storybook so primitives and feature components can be developed and reviewed in isolation across states (loading, error, empty, responsive, dark theme), and add component-level tests for the design-system primitives (including accessibility checks with axe-core) to complement the existing page-level integration tests. To reduce className duplication and markup size, I would replace long repeated Tailwind utility strings with reusable Tailwind utility components using vanila CSS any `components` layer.
