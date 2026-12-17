import { createFileRoute } from "@tanstack/react-router";
import * as v from "valibot";

import { m } from "#/integrations/paraglide/messages";
import { ProductListingSection } from "#/modules/product/listing/product-listing-section";
import { fetchProductsSchema } from "#/modules/product/services/schema";

export const Route = createFileRoute("/_authenticated/")({
  component: Home,
  validateSearch: v.union([fetchProductsSchema]),
});

function Home() {
  return (
    <main className="p-8">
      <h1 className="mb-6 text-3xl font-bold">{m.products_title()}</h1>
      <ProductListingSection />
    </main>
  );
}
