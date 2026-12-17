import { QueryClient } from "@tanstack/react-query";
import { createOptimisticProductStore } from "#/modules/product/contexts/optimistic-product-store";

export function getContext() {
  const queryClient = new QueryClient();
  const optimisticProductStore = createOptimisticProductStore();

  return {
    queryClient,
    optimisticProductStore,
  };
}
