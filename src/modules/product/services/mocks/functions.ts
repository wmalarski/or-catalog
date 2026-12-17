import { vi } from "vite-plus/test";

import {
  createProduct,
  deleteProduct,
  fetchProduct,
  fetchProducts,
  fetchProductsByCategory,
  searchProducts,
  updateProduct,
} from "#/modules/product/services/server";
import type {
  CreateProductArgs,
  FetchProductsArgs,
  ProductIdArgs,
  UpdateProductArgs,
} from "#/modules/product/services/schema";

type FetchProductsResult = Awaited<ReturnType<typeof fetchProducts>>;
type FetchProductResult = Awaited<ReturnType<typeof fetchProduct>>;
type CreateProductResult = Awaited<ReturnType<typeof createProduct>>;
type UpdateProductResult = Awaited<ReturnType<typeof updateProduct>>;
type DeleteProductResult = Awaited<ReturnType<typeof deleteProduct>>;

/**
 * Browser-mode replacement for the TanStack Start server functions.
 *
 * The real handlers run on the server and call DummyJSON through
 * `fetchDummyJson`. In browser tests we run the same HTTP call in the browser
 * so MSW can intercept and mock it at the network layer.
 */
export const fetchProductsServerFn = vi.fn<
  ({ data }: { data: FetchProductsArgs }) => Promise<FetchProductsResult>
>(async ({ data }) => {
  const { category, q, ...params } = data;

  if (category) {
    return fetchProductsByCategory({ ...params, category, q });
  }

  if (q !== undefined) {
    return searchProducts({ ...params, q });
  }

  return fetchProducts(params);
});

export const fetchProductServerFn = vi.fn<
  ({ data }: { data: ProductIdArgs }) => Promise<FetchProductResult>
>(async ({ data }) => fetchProduct(data));

export const createProductServerFn = vi.fn<
  ({ data }: { data: CreateProductArgs }) => Promise<CreateProductResult>
>(async ({ data }) => createProduct(data));

export const updateProductServerFn = vi.fn<
  ({ data }: { data: UpdateProductArgs }) => Promise<UpdateProductResult>
>(async ({ data }) => updateProduct(data));

export const deleteProductServerFn = vi.fn<
  ({ data }: { data: ProductIdArgs }) => Promise<DeleteProductResult>
>(async ({ data }) => deleteProduct(data));
