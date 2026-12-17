import { queryOptions } from "@tanstack/react-query";
import { fetchProductCategoriesServerFn } from "./functions";

export const productCategoriesQueryOptions = () =>
  queryOptions({
    queryKey: ["categories"],
    queryFn: () => fetchProductCategoriesServerFn(),
  });
