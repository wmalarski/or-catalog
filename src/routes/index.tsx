import { createFileRoute, redirect } from "@tanstack/react-router";
import * as v from "valibot";

import { m } from "#/integrations/paraglide/messages";
import { isAuthenticatedServerFn } from "#/modules/auth/services/functions";
import { ProductListingSection } from "#/modules/product/listing";
import { fetchProductsSchema } from "#/modules/product/services/schema";

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    const isAuthenticated = await isAuthenticatedServerFn();

    if (!isAuthenticated) {
      throw redirect({ to: "/login" });
    }
  },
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
