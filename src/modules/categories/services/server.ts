import { fetchDummyJson } from "#/integrations/dummy-json/fetch";
import { productCategoriesResponseSchema } from "./schema";

export const fetchProductCategories = () => {
  return fetchDummyJson({
    path: "/products/categories",
    schema: productCategoriesResponseSchema,
  });
};
