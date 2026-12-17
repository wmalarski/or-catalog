import { useId, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { decode } from "decode-formdata";
import { SlidersHorizontalIcon } from "lucide-react";

import { Button } from "#/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "#/components/ui/drawer";
import { Field, FieldGroup, FieldLabel } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { m } from "#/integrations/paraglide/messages";

import { CategorySelect } from "#/modules/categories/components/category-select";
import { updateProductListQuery } from "./product-list-query";

type ProductFilters = {
  q: string;
  category: string;
  minPrice?: number;
  maxPrice?: number;
};

const parseOptionalNumber = (value: unknown) => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }

  if (typeof value !== "string" || value.trim() === "") {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

export function FilterProducts() {
  const search = useSearch({ from: "/_authenticated/" });
  const navigate = useNavigate({ from: "/" });

  const [open, setOpen] = useState(false);

  const applyQuery = ({ q, category, minPrice, maxPrice }: ProductFilters) => {
    const nextSearch = updateProductListQuery(search, {
      q: q.trim() || undefined,
      category: category.trim() || undefined,
      minPrice,
      maxPrice,
    });

    setOpen(false);
    void navigate({ to: "/", search: nextSearch });
  };

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger render={<Button variant="outline" />}>
        <SlidersHorizontalIcon />
        {m.products_filter_trigger()}
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{m.products_filter_title()}</DrawerTitle>
          <DrawerDescription>{m.products_filter_description()}</DrawerDescription>
        </DrawerHeader>
        <FilterProductsForm onApply={applyQuery} />
      </DrawerContent>
    </Drawer>
  );
}

type FilterProductsFormProps = {
  onApply: (filters: ProductFilters) => void;
};

function FilterProductsForm({ onApply }: FilterProductsFormProps) {
  const titleId = useId();
  const categoryId = useId();
  const minPriceId = useId();
  const maxPriceId = useId();
  const search = useSearch({ from: "/_authenticated/" });
  const defaultTitleQuery = search.q ?? "";
  const defaultCategory = search.category ?? "";
  const defaultMinPrice = search.minPrice === undefined ? "" : String(search.minPrice);
  const defaultMaxPrice = search.maxPrice === undefined ? "" : String(search.maxPrice);

  return (
    <form
      action={(formData) => {
        const data = decode(formData);
        onApply({
          q: typeof data.q === "string" ? data.q : "",
          category: typeof data.category === "string" ? data.category : "",
          minPrice: parseOptionalNumber(data.minPrice),
          maxPrice: parseOptionalNumber(data.maxPrice),
        });
      }}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex-1 overflow-y-auto p-4">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor={titleId}>{m.products_filter_title_label()}</FieldLabel>
            <Input
              id={titleId}
              name="q"
              defaultValue={defaultTitleQuery}
              placeholder={m.products_filter_title_placeholder()}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={categoryId}>{m.products_form_category()}</FieldLabel>
            <CategorySelect id={categoryId} name="category" defaultValue={defaultCategory} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor={minPriceId}>{m.products_filter_min_price()}</FieldLabel>
              <Input
                id={minPriceId}
                name="minPrice"
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                defaultValue={defaultMinPrice}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={maxPriceId}>{m.products_filter_max_price()}</FieldLabel>
              <Input
                id={maxPriceId}
                name="maxPrice"
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                defaultValue={defaultMaxPrice}
              />
            </Field>
          </div>
        </FieldGroup>
      </div>
      <DrawerFooter>
        <Button type="submit" className="w-full">
          {m.products_filter_apply()}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => onApply({ q: "", category: "", minPrice: undefined, maxPrice: undefined })}
        >
          {m.products_filter_clear()}
        </Button>
      </DrawerFooter>
    </form>
  );
}
