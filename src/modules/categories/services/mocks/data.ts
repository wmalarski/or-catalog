import { listMockProducts } from "#/modules/product/services/mocks/data";

export type MockCategory = {
  slug: string;
  name: string;
  url: string;
};

const categoryLabels: Record<string, string> = {
  beauty: "Beauty",
  fragrances: "Fragrances",
  furniture: "Furniture",
  groceries: "Groceries",
  "kitchen-accessories": "Kitchen Accessories",
  laptops: "Laptops",
  smartphones: "Smartphones",
  "womens-bags": "Womens Bags",
};

const categoryName = (slug: string) =>
  categoryLabels[slug] ??
  slug
    .split("-")
    .map((word) => (word ? `${word[0]!.toUpperCase()}${word.slice(1)}` : word))
    .join(" ");

export const listMockCategories = (): MockCategory[] => {
  const slugs = new Set([
    ...Object.keys(categoryLabels),
    ...listMockProducts().map((product) => product.category),
  ]);

  return [...slugs].toSorted().map((slug) => ({
    slug,
    name: categoryName(slug),
    url: `https://dummyjson.com/products/category/${slug}`,
  }));
};
