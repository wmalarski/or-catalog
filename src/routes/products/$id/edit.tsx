import { Link, createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import * as v from "valibot";

import { buttonVariants } from "#/components/ui/button";
import { m } from "#/integrations/paraglide/messages";
import { DummyJsonFetchError } from "#/integrations/dummy-json/error";
import { isAuthenticatedServerFn } from "#/modules/auth/services/functions";
import { isProductRemoved } from "#/modules/product/contexts/optimistic-product-store";
import { EditProductForm } from "#/modules/product/forms/edit-product-form";
import { productQueryOptions } from "#/modules/product/services/options";
import { productIdParamSchema } from "#/modules/product/services/schema";

export const Route = createFileRoute("/products/$id/edit")({
  params: {
    parse: (params) => {
      const result = v.safeParse(productIdParamSchema, params);
      return result.success ? result.output : false;
    },
    stringify: (params) => ({
      id: String(params.id),
    }),
  },
  beforeLoad: async () => {
    const isAuthenticated = await isAuthenticatedServerFn();

    if (!isAuthenticated) {
      throw redirect({ to: "/login" });
    }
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
      <div className="mb-6 flex flex-col gap-2">
        <Link to="/" className={buttonVariants({ variant: "link", className: "w-fit px-0" })}>
          <ArrowLeftIcon />
          {m.products_back_to_list()}
        </Link>
        <h1 className="text-3xl font-bold">{m.products_edit_title()}</h1>
        <p className="text-sm text-muted-foreground">{m.products_edit_subtitle()}</p>
      </div>
      <div className="rounded-lg border p-6 shadow-sm">
        <EditProductForm key={product.id} product={product} />
      </div>
    </main>
  );
}
