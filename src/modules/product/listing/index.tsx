import { Suspense } from "react";
import { QueryErrorResetBoundary } from "@tanstack/react-query";

import { DataErrorFallback } from "#/components/shared/data-error-fallback";
import { ErrorBoundary } from "#/components/shared/error-boundary";
import { m } from "#/integrations/paraglide/messages";

import { ProductListing } from "./product-listing";
import { ProductListingSkeleton } from "./product-listing-skeleton";

export function ProductListingSection() {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          fallback={({ error, reset: resetBoundary }) => (
            <DataErrorFallback
              error={error}
              title={m.products_error_title()}
              onRetry={resetBoundary}
            />
          )}
        >
          <Suspense fallback={<ProductListingSkeleton />}>
            <ProductListing />
          </Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
