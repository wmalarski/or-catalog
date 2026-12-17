import { Suspense, type ReactNode } from "react";
import { QueryErrorResetBoundary, useSuspenseQuery } from "@tanstack/react-query";
import type { Select as SelectPrimitive } from "@base-ui/react/select";

import { DataErrorFallback } from "#/components/shared/data-error-fallback";
import { ErrorBoundary } from "#/components/shared/error-boundary";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";
import { Skeleton } from "#/components/ui/skeleton";
import { cn } from "#/lib/utils";
import { m } from "#/integrations/paraglide/messages";

import { productCategoriesQueryOptions } from "#/modules/categories/services/options";

type CategorySelectProps = Omit<SelectPrimitive.Root.Props<string>, "children" | "items"> & {
  className?: string;
  placeholder?: ReactNode;
};

export function CategorySelect({
  className,
  placeholder = m.products_form_category_placeholder(),
  ...selectProps
}: CategorySelectProps) {
  const { id } = selectProps;

  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          fallback={({ error, reset: resetBoundary }) => (
            <DataErrorFallback
              error={error}
              title={m.products_categories_error_title()}
              onRetry={resetBoundary}
            />
          )}
        >
          <Suspense
            fallback={
              <Skeleton
                id={id ? `${id}-loading` : undefined}
                role="status"
                aria-busy="true"
                aria-label={m.products_categories_loading()}
                className="h-9 w-full"
              />
            }
          >
            <CategorySelectControl
              {...selectProps}
              className={className}
              placeholder={placeholder}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}

function CategorySelectControl({
  id,
  className,
  placeholder,
  ...selectProps
}: CategorySelectProps) {
  const { data: categories } = useSuspenseQuery(productCategoriesQueryOptions());

  const options = categories.map((category) => ({
    value: category.slug,
    label: category.name,
  }));

  return (
    <Select {...selectProps} items={options}>
      <SelectTrigger id={id} className={cn("w-full", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
