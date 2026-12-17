import type { FetchProductsArgs } from "../services/schema";

type ProductListQueryPatch = {
  [Key in keyof FetchProductsArgs]?: FetchProductsArgs[Key] | undefined;
};

export function updateProductListQuery(
  search: FetchProductsArgs,
  patch: ProductListQueryPatch,
): FetchProductsArgs {
  const nextSearch: FetchProductsArgs = { ...search, ...patch, skip: 0 };

  for (const key of Object.keys(nextSearch) as Array<keyof FetchProductsArgs>) {
    if (nextSearch[key] === undefined) {
      delete nextSearch[key];
    }
  }

  return nextSearch;
}

export function getPageHref(search: FetchProductsArgs, page: number, limit: number): string {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries({
    ...search,
    skip: (page - 1) * limit,
  })) {
    if (value !== undefined) {
      query.set(key, String(value));
    }
  }

  const searchString = query.toString();
  return searchString ? `/?${searchString}` : "/";
}
