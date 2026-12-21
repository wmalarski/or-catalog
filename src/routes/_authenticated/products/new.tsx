import { createFileRoute } from "@tanstack/react-router";

import { Hero } from "#/components/ui/hero";
import { m } from "#/integrations/paraglide/messages";
import { CreateProductForm } from "#/modules/product/forms/create-product-form";

export const Route = createFileRoute("/_authenticated/products/new")({
  component: NewProductPage,
});

function NewProductPage() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <Hero.Container>
        <Hero.HomeLink />
        <Hero.Heading>{m.products_new_title()}</Hero.Heading>
        <Hero.Description>{m.products_new_subtitle()}</Hero.Description>
      </Hero.Container>
      <CreateProductForm />
    </main>
  );
}
