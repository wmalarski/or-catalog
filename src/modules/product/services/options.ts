import { keepPreviousData, mutationOptions, queryOptions } from "@tanstack/react-query";

const PRODUCT_QUERY_STALE_TIME = 10_000;

import {
  createProductServerFn,
  deleteProductServerFn,
  fetchProductServerFn,
  fetchProductsServerFn,
  updateProductServerFn,
} from "./functions";
import type {
  CreateProductArgs,
  FetchProductsArgs,
  ProductIdArgs,
  UpdateProductArgs,
} from "./schema";

export const productsQueryOptions = (params: FetchProductsArgs = {}) =>
  queryOptions({
    queryKey: ["products", params],
    queryFn: () => fetchProductsServerFn({ data: params }),
    placeholderData: keepPreviousData,
    staleTime: PRODUCT_QUERY_STALE_TIME,
  });

export const productQueryOptions = (params: ProductIdArgs) =>
  queryOptions({
    queryKey: ["products", params.id],
    queryFn: () => fetchProductServerFn({ data: params }),
    staleTime: PRODUCT_QUERY_STALE_TIME,
  });

export const createProductMutationOptions = mutationOptions({
  mutationKey: ["products", "create"],
  mutationFn: (variables: CreateProductArgs) => createProductServerFn({ data: variables }),
});

export const updateProductMutationOptions = mutationOptions({
  mutationKey: ["products", "update"],
  mutationFn: (variables: UpdateProductArgs) => updateProductServerFn({ data: variables }),
});

export const deleteProductMutationOptions = mutationOptions({
  mutationKey: ["products", "delete"],
  mutationFn: (variables: ProductIdArgs) => deleteProductServerFn({ data: variables }),
});
