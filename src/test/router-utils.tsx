import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router";
import type { AnyRoute, AnyRouter } from "@tanstack/react-router";
import { render } from "vitest-browser-react";

import { Toaster } from "#/components/ui/toast";

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

export function createTestRouter(
  routes: (rootRoute: ReturnType<typeof createTestRootRoute>) => Array<AnyRoute>,
  initialLocation = "/",
) {
  const rootRoute = createTestRootRoute();
  const routeTree = rootRoute.addChildren(routes(rootRoute));
  const history = createMemoryHistory({ initialEntries: [initialLocation] });

  return createRouter({ routeTree, history });
}

export function createTestRootRoute() {
  return createRootRoute({
    component: () => <Outlet />,
  });
}

type RenderWithRouterOptions = {
  queryClient?: QueryClient;
};

export async function renderWithRouter<TRouter extends AnyRouter>(
  router: TRouter,
  { queryClient = createTestQueryClient() }: RenderWithRouterOptions = {},
) {
  const result = await render(
    <QueryClientProvider client={queryClient}>
      <Toaster>
        <RouterProvider router={router} />
      </Toaster>
    </QueryClientProvider>,
  );

  return { ...result, router, queryClient };
}
