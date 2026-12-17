import { vi } from "vite-plus/test";

import { fetchProductCategories } from "#/modules/categories/services/server";

type FetchProductCategoriesResult = Awaited<ReturnType<typeof fetchProductCategories>>;

export const fetchProductCategoriesServerFn = vi.fn<() => Promise<FetchProductCategoriesResult>>(
  async () => fetchProductCategories(),
);
