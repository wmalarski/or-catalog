import { vi } from "vite-plus/test";

import { fetchProductCategories } from "#/modules/categories/services/server";

type FetchProductCategoriesResult = Awaited<ReturnType<typeof fetchProductCategories>>;

/**
 * Browser-mode replacement for the TanStack Start server functions.
 *
 * Delegates to the real service so MSW can intercept the DummyJSON request.
 */
export const fetchProductCategoriesServerFn = vi.fn<() => Promise<FetchProductCategoriesResult>>(
  async () => fetchProductCategories(),
);
