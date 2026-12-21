import { createContext, useContext, type ReactNode } from "react";
import { createStore } from "@xstate/store";
import { createJSONStorage, persist } from "@xstate/store/persist";
import { useSelector } from "@xstate/store-react";

import type { CreateProductArgs, UpdateProductArgs } from "../services/schema";

export type ProductUpdateFields = Omit<UpdateProductArgs, "id">;
export type CreatedProduct = CreateProductArgs & { id: number };

export type OptimisticProductStoreContext = {
  removedProductIds: number[];
  updatedProducts: Record<number, ProductUpdateFields>;
  createdProducts: CreatedProduct[];
};

const emptyOptimisticProductContext: OptimisticProductStoreContext = {
  removedProductIds: [],
  updatedProducts: {},
  createdProducts: [],
};

export function createOptimisticProductStore() {
  return createStore({
    context: emptyOptimisticProductContext,
    on: {
      productRemoved: (context, event: { id: number }) => {
        const { [event.id]: _removedUpdate, ...updatedProducts } = context.updatedProducts;

        return {
          ...context,
          createdProducts: context.createdProducts.filter((product) => product.id !== event.id),
          removedProductIds: context.removedProductIds.includes(event.id)
            ? context.removedProductIds
            : [...context.removedProductIds, event.id],
          updatedProducts,
        };
      },
      productUpdated: (context, event: { id: number; fields: ProductUpdateFields }) => ({
        ...context,
        createdProducts: context.createdProducts.map((product) =>
          product.id === event.id ? { ...product, ...event.fields } : product,
        ),
        updatedProducts: {
          ...context.updatedProducts,
          [event.id]: {
            ...context.updatedProducts[event.id],
            ...event.fields,
          },
        },
      }),
      productCreated: (context, event: { product: CreatedProduct }) => ({
        ...context,
        createdProducts: [...context.createdProducts, event.product],
      }),
    },
  }).with(
    persist({
      name: "optimistic-product-store",
      storage: createJSONStorage(() => sessionStorage),
    }),
  );
}

export type OptimisticProductStore = ReturnType<typeof createOptimisticProductStore>;

const OptimisticProductStoreContext = createContext<OptimisticProductStore | null>(null);

type OptimisticProductStoreProviderProps = {
  children: ReactNode;
  store: OptimisticProductStore;
};

export function OptimisticProductStoreProvider({
  children,
  store,
}: OptimisticProductStoreProviderProps) {
  return (
    <OptimisticProductStoreContext.Provider value={store}>
      {children}
    </OptimisticProductStoreContext.Provider>
  );
}

export function useOptimisticProductStore() {
  const store = useContext(OptimisticProductStoreContext);

  if (!store) {
    throw new Error("useOptimisticProductStore must be used within OptimisticProductStoreProvider");
  }

  return store;
}

export function useOptimisticProductUpdate(productId: number): ProductUpdateFields | undefined {
  const store = useOptimisticProductStore();

  return useSelector(store, (snapshot) => snapshot.context.updatedProducts[productId]);
}

export function useRemovedProductIds(): number[] {
  const store = useOptimisticProductStore();

  return useSelector(store, (snapshot) => snapshot.context.removedProductIds);
}

export function useCreatedProducts(): CreatedProduct[] {
  const store = useOptimisticProductStore();

  return useSelector(store, (snapshot) => snapshot.context.createdProducts);
}

export function isProductRemoved(store: OptimisticProductStore, productId: number): boolean {
  return store.getSnapshot().context.removedProductIds.includes(productId);
}

export function findCreatedProduct(
  store: OptimisticProductStore,
  productId: number,
): CreatedProduct | undefined {
  return store.getSnapshot().context.createdProducts.find((product) => product.id === productId);
}

export function getOptimisticProductUpdate(
  store: OptimisticProductStore,
  productId: number,
): ProductUpdateFields | undefined {
  return store.getSnapshot().context.updatedProducts[productId];
}

export function isCreatedProduct(store: OptimisticProductStore, productId: number): boolean {
  return findCreatedProduct(store, productId) !== undefined;
}
