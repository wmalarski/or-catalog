import * as React from "react";
import { cn } from "cn";

import { Button } from "#/components/ui/button";
import { m } from "#/integrations/paraglide/messages";
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react";

const MAX_PAGE_ITEMS = 7;

type PageItem = number | "ellipsis-start" | "ellipsis-end";

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  );
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex items-center gap-1", className)}
      {...props}
    />
  );
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = {
  isActive?: boolean;
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">;

function PaginationLink({ className, isActive, size = "icon", ...props }: PaginationLinkProps) {
  return (
    <Button
      variant={isActive ? "outline" : "ghost"}
      size={size}
      className={cn(className)}
      nativeButton={false}
      render={
        <a
          aria-current={isActive ? "page" : undefined}
          data-slot="pagination-link"
          data-active={isActive}
          {...props}
        />
      }
    />
  );
}

function PaginationPrevious({
  className,
  text = "Previous",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      className={cn("pl-2!", className)}
      {...props}
    >
      <ChevronLeftIcon data-icon="inline-start" />
      <span
        className="
          hidden
          sm:block
        "
      >
        {text}
      </span>
    </PaginationLink>
  );
}

function PaginationNext({
  className,
  text = "Next",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="default"
      className={cn("pr-2!", className)}
      {...props}
    >
      <span
        className="
          hidden
          sm:block
        "
      >
        {text}
      </span>
      <ChevronRightIcon data-icon="inline-end" />
    </PaginationLink>
  );
}

function PaginationEllipsis({
  className,
  label = "More pages",
  ...props
}: React.ComponentProps<"span"> & { label?: string }) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn(
        `
          flex size-9 items-center justify-center
          [&_svg:not([class*='size-'])]:size-4
        `,
        className,
      )}
      {...props}
    >
      <MoreHorizontalIcon />
      <span className="sr-only">{label}</span>
    </span>
  );
}

function getPageItems(currentPage: number, totalPages: number): Array<PageItem> {
  if (totalPages <= MAX_PAGE_ITEMS) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis-end", totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "ellipsis-start",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "ellipsis-start",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis-end",
    totalPages,
  ];
}

type InteractivePaginationProps = Omit<React.ComponentProps<"nav">, "children"> & {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  getPageHref?: (page: number) => string | undefined;
};

function InteractivePagination({
  currentPage,
  totalPages,
  onPageChange,
  getPageHref = () => undefined,
  ...props
}: InteractivePaginationProps) {
  const handlePageClick = (page: number) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    event.preventDefault();

    if (page < 1 || page > totalPages || page === currentPage) {
      return;
    }

    onPageChange(page);
  };

  const isPreviousDisabled = currentPage <= 1;
  const isNextDisabled = currentPage >= totalPages;

  return (
    <Pagination aria-label={m.pagination_label()} {...props}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={isPreviousDisabled ? undefined : getPageHref(currentPage - 1)}
            text={m.pagination_previous()}
            aria-label={m.pagination_previous_label()}
            aria-disabled={isPreviousDisabled}
            tabIndex={isPreviousDisabled ? -1 : undefined}
            className={isPreviousDisabled ? "pointer-events-none opacity-50" : undefined}
            onClick={handlePageClick(currentPage - 1)}
          />
        </PaginationItem>

        {getPageItems(currentPage, totalPages).map((item) =>
          typeof item === "number" ? (
            <PaginationItem key={item}>
              <PaginationLink
                href={getPageHref(item)}
                isActive={item === currentPage}
                aria-label={m.pagination_page_label({ page: item })}
                onClick={handlePageClick(item)}
              >
                {item}
              </PaginationLink>
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <PaginationEllipsis label={m.pagination_more()} />
            </PaginationItem>
          ),
        )}

        <PaginationItem>
          <PaginationNext
            href={isNextDisabled ? undefined : getPageHref(currentPage + 1)}
            text={m.pagination_next()}
            aria-label={m.pagination_next_label()}
            aria-disabled={isNextDisabled}
            tabIndex={isNextDisabled ? -1 : undefined}
            className={isNextDisabled ? "pointer-events-none opacity-50" : undefined}
            onClick={handlePageClick(currentPage + 1)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

export {
  InteractivePagination,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  getPageItems,
};
