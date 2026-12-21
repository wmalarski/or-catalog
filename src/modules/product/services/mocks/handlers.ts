import { http, HttpResponse } from "msw/http";
import type { JsonBodyType } from "msw";

import { DUMMY_JSON_ORIGIN, readJsonBody } from "#/integrations/mocks/utils";

import {
  addMockProduct,
  deleteMockProduct,
  findMockProduct,
  listMockProducts,
  updateMockProduct,
  type MockProduct,
} from "./data";

const parseNonNegativeInteger = (value: string | null, fallback: number): number => {
  if (value === null || value.trim() === "") return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback;
};

const sortProducts = (
  products: MockProduct[],
  sortBy: string | null,
  order: "asc" | "desc",
): MockProduct[] => {
  if (sortBy !== "title" && sortBy !== "price") return products;

  const sorted = products.toSorted((left, right) => {
    const comparison =
      sortBy === "price" ? left.price - right.price : left.title.localeCompare(right.title);
    return order === "desc" ? -comparison : comparison;
  });

  return sorted;
};

const selectProductFields = (product: MockProduct, select: string): JsonBodyType => {
  const fields = select
    .split(",")
    .map((field) => field.trim())
    .filter((field) => field in product);

  return Object.fromEntries(
    fields.map((field) => [field, product[field as keyof MockProduct]]),
  ) as JsonBodyType;
};

const createProductsResponse = (products: MockProduct[], url: URL) => {
  const limit = parseNonNegativeInteger(url.searchParams.get("limit"), 30);
  const skip = parseNonNegativeInteger(url.searchParams.get("skip"), 0);
  const select = url.searchParams.get("select");
  const sortBy = url.searchParams.get("sortBy");
  const order = url.searchParams.get("order") === "desc" ? "desc" : "asc";

  const sortedProducts = sortProducts(products, sortBy, order);
  const paginatedProducts =
    limit > 0 ? sortedProducts.slice(skip, skip + limit) : sortedProducts.slice(skip);
  const responseProducts = select
    ? paginatedProducts.map((product) => selectProductFields(product, select))
    : paginatedProducts;

  return HttpResponse.json({
    products: responseProducts,
    total: sortedProducts.length,
    skip,
    limit,
  });
};

const productNotFound = (id: string) =>
  HttpResponse.json({ message: `Product with id '${id}' not found` }, { status: 404 });

const toUpdateProductResponse = (product: MockProduct) => ({
  id: product.id,
  title: product.title,
  description: product.description,
  category: product.category,
  price: product.price,
  discountPercentage: product.discountPercentage,
  rating: product.rating,
  stock: product.stock,
  brand: product.brand,
  thumbnail: product.thumbnail,
  images: product.images,
});

const handleUpdateProduct = async (id: string, request: Request) => {
  const productId = Number(id);
  const body = await readJsonBody(request);
  const product = Number.isInteger(productId)
    ? updateMockProduct(productId, body as Partial<Omit<MockProduct, "id">>)
    : undefined;

  return product ? HttpResponse.json(toUpdateProductResponse(product)) : productNotFound(id);
};

export const productHandlers = [
  http.get(`${DUMMY_JSON_ORIGIN}/products/search`, ({ request }) => {
    const url = new URL(request.url);
    const query = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    const products = listMockProducts().filter((product) =>
      [product.title, product.description, product.category, product.brand]
        .filter((value): value is string => value !== undefined)
        .some((value) => value.toLowerCase().includes(query)),
    );

    return createProductsResponse(products, url);
  }),

  http.get(`${DUMMY_JSON_ORIGIN}/products/category/:category`, ({ params, request }) => {
    const category = String(params.category).toLowerCase();
    const products = listMockProducts().filter(
      (product) => product.category.toLowerCase() === category,
    );

    return createProductsResponse(products, new URL(request.url));
  }),

  http.get(`${DUMMY_JSON_ORIGIN}/products/:id`, ({ params }) => {
    const id = String(params.id);
    const productId = Number(id);
    const product = Number.isInteger(productId) ? findMockProduct(productId) : undefined;

    return product ? HttpResponse.json(product) : productNotFound(id);
  }),

  http.post(`${DUMMY_JSON_ORIGIN}/products/add`, async ({ request }) => {
    const body = await readJsonBody(request);
    const title = typeof body.title === "string" ? body.title.trim() : "";

    if (!title) {
      return HttpResponse.json({ message: "Title is required" }, { status: 400 });
    }

    const product = addMockProduct({ ...(body as Partial<MockProduct>), title });
    return HttpResponse.json(product);
  }),

  http.patch(`${DUMMY_JSON_ORIGIN}/products/:id`, ({ params, request }) =>
    handleUpdateProduct(String(params.id), request),
  ),

  http.delete(`${DUMMY_JSON_ORIGIN}/products/:id`, ({ params }) => {
    const id = String(params.id);
    const productId = Number(id);
    const product = Number.isInteger(productId) ? deleteMockProduct(productId) : undefined;

    if (!product) return productNotFound(id);

    return HttpResponse.json({
      id: product.id,
      title: product.title,
      isDeleted: true,
      deletedOn: new Date().toISOString(),
    });
  }),

  http.get(`${DUMMY_JSON_ORIGIN}/products`, ({ request }) =>
    createProductsResponse(listMockProducts(), new URL(request.url)),
  ),
];
