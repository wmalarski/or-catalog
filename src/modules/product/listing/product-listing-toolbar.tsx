import { PlusIcon } from "lucide-react";

import { ButtonLink } from "#/components/ui/button-link";
import { Card, CardContent } from "#/components/ui/card";
import { m } from "#/integrations/paraglide/messages";

import { FilterProducts } from "./filter-products";
import { SearchProducts } from "./search-products";
import { SortProducts } from "./sort-products";

export function ProductListingToolbar() {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <SearchProducts />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ButtonLink to="/products/new" size="sm" variant="outline">
            <PlusIcon />
            {m.products_add()}
          </ButtonLink>
          <div className="flex flex-wrap items-center gap-2">
            <SortProducts />
            <FilterProducts />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
