import { queryOptions } from "@tanstack/react-query";
import { fetchProductCategoriesServerFn } from "./functions";

const CATEGORIES_QUERY_STALE_TIME = 1000 * 60 * 60;
const CATEGORIES_QUERY_GC_TIME = 1000 * 60 * 60 * 24;

export const productCategoriesQueryOptions = () =>
  queryOptions({
    queryKey: ["categories"],
    queryFn: () => fetchProductCategoriesServerFn(),
    staleTime: CATEGORIES_QUERY_STALE_TIME,
    gcTime: CATEGORIES_QUERY_GC_TIME,
  });
