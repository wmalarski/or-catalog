import * as v from "valibot";

export const productDimensionsSchema = v.object({
  width: v.number(),
  height: v.number(),
  depth: v.number(),
});

export const productReviewSchema = v.object({
  rating: v.number(),
  comment: v.string(),
  date: v.string(),
  reviewerName: v.string(),
  reviewerEmail: v.string(),
});

export const productMetaSchema = v.object({
  createdAt: v.string(),
  updatedAt: v.string(),
  barcode: v.string(),
  qrCode: v.string(),
});

export const productSchema = v.object({
  id: v.number(),
  title: v.string(),
  description: v.string(),
  category: v.string(),
  price: v.number(),
  discountPercentage: v.number(),
  rating: v.number(),
  stock: v.number(),
  tags: v.array(v.string()),
  brand: v.optional(v.string()),
  sku: v.string(),
  weight: v.number(),
  dimensions: productDimensionsSchema,
  warrantyInformation: v.string(),
  shippingInformation: v.string(),
  availabilityStatus: v.string(),
  reviews: v.array(productReviewSchema),
  returnPolicy: v.string(),
  minimumOrderQuantity: v.number(),
  meta: productMetaSchema,
  thumbnail: v.string(),
  images: v.array(v.string()),
});

export const productsResponseSchema = v.object({
  products: v.array(productSchema),
  total: v.number(),
  skip: v.number(),
  limit: v.number(),
});

export const createProductResponseSchema = v.object({
  id: v.number(),
  title: v.string(),
});

export const updateProductResponseSchema = v.object({
  id: v.number(),
  title: v.string(),
  description: v.string(),
  category: v.string(),
  price: v.number(),
  discountPercentage: v.number(),
  rating: v.number(),
  stock: v.number(),
  brand: v.optional(v.string()),
  thumbnail: v.string(),
  images: v.array(v.string()),
});

export const deleteProductResponseSchema = v.object({
  id: v.number(),
  title: v.string(),
  isDeleted: v.boolean(),
  deletedOn: v.string(),
});

export const productIdSchema = v.object({
  id: v.pipe(v.number(), v.integer(), v.minValue(1)),
});

export const productIdParamSchema = v.object({
  id: v.pipe(v.string(), v.transform(Number), v.number(), v.integer(), v.minValue(1)),
});

export const productSortBySchema = v.picklist(["title", "price"]);
export const productSortOrderSchema = v.picklist(["asc", "desc"]);

export const fetchProductsSchema = v.object({
  limit: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),
  skip: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),
  select: v.optional(v.string()),
  sortBy: v.optional(productSortBySchema),
  order: v.optional(productSortOrderSchema),
  q: v.optional(v.string()),
  category: v.optional(v.string()),
  minPrice: v.optional(v.pipe(v.number(), v.minValue(0))),
  maxPrice: v.optional(v.pipe(v.number(), v.minValue(0))),
});

const productWritableFields = {
  description: v.optional(v.string()),
  category: v.optional(v.string()),
  price: v.optional(v.number()),
  discountPercentage: v.optional(v.number()),
  rating: v.optional(v.number()),
  stock: v.optional(v.number()),
  tags: v.optional(v.array(v.string())),
  brand: v.optional(v.string()),
  sku: v.optional(v.string()),
  weight: v.optional(v.number()),
  dimensions: v.optional(productDimensionsSchema),
  warrantyInformation: v.optional(v.string()),
  shippingInformation: v.optional(v.string()),
  availabilityStatus: v.optional(v.string()),
  returnPolicy: v.optional(v.string()),
  minimumOrderQuantity: v.optional(v.number()),
  thumbnail: v.optional(v.string()),
  images: v.optional(v.array(v.string())),
};

export const createProductSchema = v.object({
  title: v.pipe(v.string(), v.minLength(1)),
  ...productWritableFields,
});

export const updateProductSchema = v.object({
  id: v.pipe(v.number(), v.integer(), v.minValue(1)),
  title: v.optional(v.pipe(v.string(), v.minLength(1))),
  ...productWritableFields,
});

export type Product = v.InferOutput<typeof productSchema>;
/** @public */
export type ProductsResponse = v.InferOutput<typeof productsResponseSchema>;
export type ProductIdArgs = v.InferOutput<typeof productIdSchema>;
export type FetchProductsArgs = v.InferOutput<typeof fetchProductsSchema>;
export type ProductSortBy = v.InferOutput<typeof productSortBySchema>;
export type ProductSortOrder = v.InferOutput<typeof productSortOrderSchema>;
export type CreateProductArgs = v.InferOutput<typeof createProductSchema>;
export type UpdateProductArgs = v.InferOutput<typeof updateProductSchema>;
