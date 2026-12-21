import { authorizedFetchDummyJson } from "#/integrations/dummy-json/fetch";
import { getAccessTokenOrThrow } from "#/integrations/session/cookie";
import { productCategoriesResponseSchema } from "./schema";

export const fetchProductCategories = () => {
  return authorizedFetchDummyJson({
    token: getAccessTokenOrThrow(),
    path: "/products/categories",
    schema: productCategoriesResponseSchema,
  });
};
