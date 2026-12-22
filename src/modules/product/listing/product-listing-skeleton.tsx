import { Skeleton } from "#/components/ui/skeleton";
import { m } from "#/integrations/paraglide/messages";

export function ProductListingSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label={m.products_loading()}>
      <ul
        className="
          grid grid-cols-1 gap-4
          sm:grid-cols-2
          lg:grid-cols-3
          xl:grid-cols-4
        "
      >
        {Array.from({ length: 8 }, (_, index) => (
          <li
            key={index}
            className="overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm"
          >
            <Skeleton className="aspect-square rounded-none" />
            <div className="flex flex-col gap-2 p-4">
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-5 w-1/3" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
