import { createFileRoute } from "@tanstack/react-router";

import { Hero } from "#/components/ui/hero";
import { m } from "#/integrations/paraglide/messages";
import { ProductListingSection } from "#/modules/product/listing/product-listing-section";
import { fetchProductsSchema } from "#/modules/product/services/schema";

export const Route = createFileRoute("/_authenticated/")({
  component: Home,
  validateSearch: fetchProductsSchema,
});

function Home() {
  return (
    <main className="p-8">
      <Hero.Heading className="mb-6">{m.products_title()}</Hero.Heading>
      <ProductListingSection />
    </main>
  );
}
