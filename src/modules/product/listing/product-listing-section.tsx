import { Suspense } from "react";
import { QueryErrorResetBoundary } from "@tanstack/react-query";

import { DataErrorFallback } from "#/components/shared/data-error-fallback";
import { ErrorBoundary } from "#/components/shared/error-boundary";
import { m } from "#/integrations/paraglide/messages";

import { ProductListing } from "./product-listing";
import { ProductListingSkeleton } from "./product-listing-skeleton";
import { ProductListingToolbar } from "./product-listing-toolbar";

export function ProductListingSection() {
  return (
    <div className="flex flex-col gap-6">
      <ProductListingToolbar />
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
    </div>
  );
}
