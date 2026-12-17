import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";

import { buttonVariants } from "#/components/ui/button";
import { m } from "#/integrations/paraglide/messages";
import { isAuthenticatedServerFn } from "#/modules/auth/services/functions";
import { CreateProductForm } from "#/modules/product/forms/create-product-form";

export const Route = createFileRoute("/products/new")({
  beforeLoad: async () => {
    const isAuthenticated = await isAuthenticatedServerFn();

    if (!isAuthenticated) {
      throw redirect({ to: "/login" });
    }
  },
  component: NewProductPage,
});

function NewProductPage() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <div className="mb-6 flex flex-col gap-2">
        <Link to="/" className={buttonVariants({ variant: "link", className: "w-fit px-0" })}>
          <ArrowLeftIcon />
          {m.products_back_to_list()}
        </Link>
        <h1 className="text-3xl font-bold">{m.products_new_title()}</h1>
        <p className="text-sm text-muted-foreground">{m.products_new_subtitle()}</p>
      </div>
      <div className="rounded-lg border p-6 shadow-sm">
        <CreateProductForm />
      </div>
    </main>
  );
}
