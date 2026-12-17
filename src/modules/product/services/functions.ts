import { createServerFn } from "@tanstack/react-start";

import { authMiddleware } from "#/modules/auth/services/middleware";
import {
  createProductSchema,
  fetchProductsSchema,
  productIdSchema,
  updateProductSchema,
} from "./schema";
import {
  createProduct,
  deleteProduct,
  fetchProduct,
  fetchProducts,
  fetchProductsByCategory,
  searchProducts,
  updateProduct,
} from "./server";

export const fetchProductsServerFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator(fetchProductsSchema)
  .handler(async ({ data }) => {
    const { category, q, ...params } = data;

    if (category) {
      return fetchProductsByCategory({ ...params, category, q });
    }

    if (q !== undefined) {
      return searchProducts({ ...params, q });
    }

    return fetchProducts(params);
  });

export const fetchProductServerFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator(productIdSchema)
  .handler(async ({ data }) => fetchProduct(data));

export const createProductServerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(createProductSchema)
  .handler(async ({ data }) => createProduct(data));

export const updateProductServerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(updateProductSchema)
  .handler(async ({ data }) => updateProduct(data));

export const deleteProductServerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(productIdSchema)
  .handler(async ({ data }) => deleteProduct(data));
