import { useId, type ComponentProps } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";

import { Label } from "#/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";
import { m } from "#/integrations/paraglide/messages";

import type { ProductSortBy, ProductSortOrder } from "../services/schema";
import { updateProductListQuery } from "./product-list-query";

type SortOption = {
  value: string;
  label: () => string;
  sortBy?: ProductSortBy;
  order?: ProductSortOrder;
};

const sortOptions = [
  { value: "none", label: () => m.products_sort_none() },
  { value: "title-asc", label: () => m.products_sort_asc(), sortBy: "title", order: "asc" },
  { value: "title-desc", label: () => m.products_sort_desc(), sortBy: "title", order: "desc" },
  { value: "price-asc", label: () => m.products_sort_price_asc(), sortBy: "price", order: "asc" },
  {
    value: "price-desc",
    label: () => m.products_sort_price_desc(),
    sortBy: "price",
    order: "desc",
  },
] satisfies SortOption[];

export function SortProducts() {
  const id = useId();
  const search = useSearch({ from: "/_authenticated/" });
  const navigate = useNavigate({ from: "/" });

  const options = sortOptions.map((option) => ({
    value: option.value,
    label: option.label(),
  }));

  const currentValue =
    sortOptions.find((option) => option.sortBy === search.sortBy && option.order === search.order)
      ?.value ?? "none";

  const onValueChange: ComponentProps<typeof Select>["onValueChange"] = (value) => {
    const option = sortOptions.find((item) => item.value === value);
    if (!option) {
      return;
    }

    const nextSearch = updateProductListQuery(
      search,
      option.sortBy && option.order
        ? { sortBy: option.sortBy, order: option.order }
        : { sortBy: undefined, order: undefined },
    );

    void navigate({ to: "/", search: nextSearch });
  };

  return (
    <div className="flex items-center gap-2">
      <Label htmlFor={id}>{m.products_sort_label()}</Label>
      <Select items={options} value={currentValue} onValueChange={onValueChange}>
        <SelectTrigger id={id} className="w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
