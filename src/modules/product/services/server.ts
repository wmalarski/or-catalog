import { authorizedFetchDummyJson } from "#/integrations/dummy-json/fetch";
import { getAccessTokenOrThrow } from "#/integrations/session/cookie";

import {
  createProductResponseSchema,
  deleteProductResponseSchema,
  productSchema,
  productsResponseSchema,
  updateProductResponseSchema,
  type CreateProductArgs,
  type FetchProductsArgs,
  type ProductIdArgs,
  type UpdateProductArgs,
} from "./schema";

type ProductListParams = Pick<FetchProductsArgs, "limit" | "skip" | "select" | "sortBy" | "order">;

type ProductFilterParams = {
  minPrice?: number;
  maxPrice?: number;
  q?: string;
};

type FilteredProductListParams = ProductListParams & ProductFilterParams;

const filterResponse = <T extends { products: Array<{ price: number; title: string }> }>(
  response: T,
  { minPrice, maxPrice, q }: ProductFilterParams,
): T => {
  const normalizedQuery = q?.toLowerCase();

  return {
    ...response,
    products: response.products.filter(
      (product) =>
        (minPrice === undefined || product.price >= minPrice) &&
        (maxPrice === undefined || product.price <= maxPrice) &&
        (normalizedQuery === undefined || product.title.toLowerCase().includes(normalizedQuery)),
    ),
  };
};

export const fetchProducts = async (params: FilteredProductListParams) => {
  const { minPrice, maxPrice, q, ...query } = params;
  const response = await authorizedFetchDummyJson({
    token: getAccessTokenOrThrow(),
    path: "/products",
    schema: productsResponseSchema,
    query,
  });

  return filterResponse(response, { minPrice, maxPrice, q });
};

export const searchProducts = async (params: FilteredProductListParams & { q: string }) => {
  const { minPrice, maxPrice, ...query } = params;
  const response = await authorizedFetchDummyJson({
    token: getAccessTokenOrThrow(),
    path: "/products/search",
    schema: productsResponseSchema,
    query,
  });

  return filterResponse(response, { minPrice, maxPrice });
};

export const fetchProductsByCategory = async (
  params: FilteredProductListParams & { category: string },
) => {
  const { category, minPrice, maxPrice, q, ...query } = params;

  const response = await authorizedFetchDummyJson({
    token: getAccessTokenOrThrow(),
    path: `/products/category/${encodeURIComponent(category)}`,
    schema: productsResponseSchema,
    query,
  });

  return filterResponse(response, { minPrice, maxPrice, q });
};

export const fetchProduct = ({ id }: ProductIdArgs) => {
  return authorizedFetchDummyJson({
    token: getAccessTokenOrThrow(),
    path: `/products/${id}`,
    schema: productSchema,
  });
};

export const createProduct = (data: CreateProductArgs) => {
  return authorizedFetchDummyJson({
    token: getAccessTokenOrThrow(),
    path: "/products/add",
    schema: createProductResponseSchema,
    options: {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  });
};

export const updateProduct = ({ id, ...data }: UpdateProductArgs) => {
  return authorizedFetchDummyJson({
    token: getAccessTokenOrThrow(),
    path: `/products/${id}`,
    schema: updateProductResponseSchema,
    options: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  });
};

export const deleteProduct = ({ id }: ProductIdArgs) => {
  return authorizedFetchDummyJson({
    token: getAccessTokenOrThrow(),
    path: `/products/${id}`,
    schema: deleteProductResponseSchema,
    options: { method: "DELETE" },
  });
};
