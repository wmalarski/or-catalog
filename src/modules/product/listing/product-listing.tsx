import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useSearch } from "@tanstack/react-router";
import { PencilIcon, PlusIcon, StarIcon } from "lucide-react";

import { buttonVariants } from "#/components/ui/button";
import { m } from "#/integrations/paraglide/messages";
import {
  useOptimisticProductUpdate,
  useRemovedProductIds,
} from "#/modules/product/contexts/optimistic-product-store";

import { DeleteProductAlertDialog } from "../forms/delete-product-alert-dialog";
import type { Product } from "../services/schema";
import { productsQueryOptions } from "../services/options";
import { FilterProducts } from "./filter-products";
import { ProductPagination } from "./product-pagination";
import { SortProducts } from "./sort-products";

const PRODUCTS_PAGE_SIZE = 8;

export function ProductListing() {
  const search = useSearch({ from: "/_authenticated/" });

  const limit = search.limit && search.limit > 0 ? search.limit : PRODUCTS_PAGE_SIZE;
  const skip = search.skip ?? 0;

  const { data } = useSuspenseQuery(productsQueryOptions({ ...search, limit, skip }));
  const removedProductIds = useRemovedProductIds();
  const products = data.products.filter((product) => !removedProductIds.includes(product.id));

  const totalPages = Math.max(1, Math.ceil(data.total / limit));
  const currentPage = Math.min(totalPages, Math.floor(skip / limit) + 1);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/products/new" className={buttonVariants({ size: "sm" })}>
          <PlusIcon />
          {m.products_add()}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <SortProducts />
          <FilterProducts />
        </div>
      </div>
      {products.length === 0 ? (
        <p className="text-muted-foreground">{m.products_empty()}</p>
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </ul>
          {totalPages > 1 ? (
            <ProductPagination currentPage={currentPage} limit={limit} totalPages={totalPages} />
          ) : null}
        </>
      )}
    </div>
  );
}

function ProductImages({
  productId,
  thumbnail,
  title,
}: {
  productId: number;
  thumbnail: string;
  title: string;
}) {
  const update = useOptimisticProductUpdate(productId);
  const image = update?.images?.[0] ?? update?.thumbnail ?? thumbnail;

  return (
    <div className="aspect-square overflow-hidden bg-muted">
      <img src={image} alt={title} loading="lazy" className="size-full object-cover" />
    </div>
  );
}

function ProductCategory({ productId, category }: { productId: number; category: string }) {
  const update = useOptimisticProductUpdate(productId);

  return <p className="text-xs text-muted-foreground capitalize">{update?.category ?? category}</p>;
}

function ProductTitle({ productId, title }: { productId: number; title: string }) {
  const update = useOptimisticProductUpdate(productId);

  return <h2 className="font-semibold leading-tight">{update?.title ?? title}</h2>;
}

function ProductDescription({
  productId,
  description,
}: {
  productId: number;
  description: string;
}) {
  const update = useOptimisticProductUpdate(productId);

  return (
    <p className="line-clamp-2 text-sm text-muted-foreground">
      {update?.description ?? description}
    </p>
  );
}

function ProductPrice({
  productId,
  price,
  discountPercentage,
}: {
  productId: number;
  price: number;
  discountPercentage: number;
}) {
  const update = useOptimisticProductUpdate(productId);
  const optimisticPrice = update?.price ?? price;
  const optimisticDiscountPercentage = update?.discountPercentage ?? discountPercentage;

  return (
    <div className="mt-auto flex flex-wrap items-center gap-2">
      <span className="text-lg font-bold">${optimisticPrice.toFixed(2)}</span>
      {optimisticDiscountPercentage > 0 ? (
        <span className="rounded bg-destructive/10 px-1.5 py-0.5 text-xs font-medium text-destructive">
          {m.products_discount({ discount: optimisticDiscountPercentage.toFixed(0) })}
        </span>
      ) : null}
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm">
      <ProductImages productId={product.id} thumbnail={product.thumbnail} title={product.title} />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <ProductCategory productId={product.id} category={product.category} />
            <ProductTitle productId={product.id} title={product.title} />
          </div>
          <div className="flex items-center gap-1">
            <Link
              to="/products/$id/edit"
              params={{ id: product.id }}
              aria-label={m.products_edit_trigger({ title: product.title })}
              className={buttonVariants({
                variant: "ghost",
                size: "icon-sm",
                className: "text-muted-foreground",
              })}
            >
              <PencilIcon />
            </Link>
            <DeleteProductAlertDialog product={product} />
          </div>
        </div>
        <ProductDescription productId={product.id} description={product.description} />
        <ProductPrice
          productId={product.id}
          price={product.price}
          discountPercentage={product.discountPercentage}
        />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <StarIcon className="size-3.5 fill-current" />
            {product.rating.toFixed(1)}
          </span>
          <span>
            {product.stock > 0
              ? m.products_in_stock({ count: product.stock })
              : m.products_out_of_stock()}
          </span>
        </div>
      </div>
    </li>
  );
}
