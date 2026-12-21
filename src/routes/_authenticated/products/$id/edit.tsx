import { createFileRoute, notFound } from "@tanstack/react-router";
import * as v from "valibot";

import { Hero } from "#/components/ui/hero";
import { m } from "#/integrations/paraglide/messages";
import { DummyJsonFetchError } from "#/integrations/dummy-json/error";
import { isProductRemoved } from "#/modules/product/contexts/optimistic-product-store";
import { EditProductForm } from "#/modules/product/forms/edit-product-form";
import { productQueryOptions } from "#/modules/product/services/options";
import { productIdParamSchema } from "#/modules/product/services/schema";

export const Route = createFileRoute("/_authenticated/products/$id/edit")({
  params: {
    parse: (params) => {
      const result = v.safeParse(productIdParamSchema, params);
      return result.success ? result.output : false;
    },
    stringify: (params) => ({
      id: String(params.id),
    }),
  },
  loader: async ({ context, params }) => {
    const id = params.id;

    if (isProductRemoved(context.optimisticProductStore, id)) {
      throw notFound();
    }

    try {
      return await context.queryClient.query({
        ...productQueryOptions({ id }),
        staleTime: "static",
      });
    } catch (error) {
      if (error instanceof DummyJsonFetchError && error.status === 404) {
        throw notFound();
      }

      throw error;
    }
  },
  component: EditProductPage,
});

function EditProductPage() {
  const product = Route.useLoaderData();

  return (
    <main className="mx-auto max-w-2xl p-8">
      <Hero.Container>
        <Hero.HomeLink />
        <Hero.Heading>{m.products_edit_title()}</Hero.Heading>
        <Hero.Description>{m.products_edit_subtitle()}</Hero.Description>
      </Hero.Container>
      <EditProductForm key={product.id} product={product} />
    </main>
  );
}
