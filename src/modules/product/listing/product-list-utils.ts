import type { CreatedProduct } from "../contexts/optimistic-product-store";
import type { FetchProductsArgs, Product } from "../services/schema";

export type ProductListItem =
  | { source: "created"; product: CreatedProduct }
  | { source: "fetched"; product: Product };

export function matchesCreatedProductFilters(
  product: CreatedProduct,
  { q, category, minPrice, maxPrice }: FetchProductsArgs,
): boolean {
  const query = q?.trim().toLowerCase();

  if (query) {
    const matchesQuery = [product.title, product.description, product.category, product.brand]
      .filter((value): value is string => value !== undefined)
      .some((value) => value.toLowerCase().includes(query));

    if (!matchesQuery) {
      return false;
    }
  }

  if (
    category !== undefined &&
    (product.category ?? "").trim().toLowerCase() !== category.trim().toLowerCase()
  ) {
    return false;
  }

  const price = product.price ?? 0;

  if (minPrice !== undefined && price < minPrice) {
    return false;
  }

  if (maxPrice !== undefined && price > maxPrice) {
    return false;
  }

  return true;
}

function getProductItemPrice(item: ProductListItem): number {
  return item.source === "created" ? (item.product.price ?? 0) : item.product.price;
}

export function sortProductItems(
  items: ProductListItem[],
  sortBy: FetchProductsArgs["sortBy"],
  order: FetchProductsArgs["order"],
): ProductListItem[] {
  if (!sortBy) {
    return items;
  }

  const direction = order === "desc" ? -1 : 1;

  return items.toSorted((left, right) => {
    const comparison =
      sortBy === "price"
        ? getProductItemPrice(left) - getProductItemPrice(right)
        : left.product.title.localeCompare(right.product.title);
    return comparison * direction;
  });
}
