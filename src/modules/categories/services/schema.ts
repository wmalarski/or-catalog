import * as v from "valibot";

export const productCategorySchema = v.object({
  slug: v.string(),
  name: v.string(),
  url: v.string(),
});

export const productCategoriesResponseSchema = v.array(productCategorySchema);

/** @public */
export type ProductCategory = v.InferOutput<typeof productCategorySchema>;
/** @public */
export type ProductCategoriesResponse = v.InferOutput<typeof productCategoriesResponseSchema>;
