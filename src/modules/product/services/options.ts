import { keepPreviousData, mutationOptions, queryOptions } from "@tanstack/react-query";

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
  });

export const productQueryOptions = (params: ProductIdArgs) =>
  queryOptions({
    queryKey: ["products", params.id],
    queryFn: () => fetchProductServerFn({ data: params }),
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
