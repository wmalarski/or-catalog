import { useNavigate, useSearch } from "@tanstack/react-router";

import { InteractivePagination } from "#/components/ui/pagination";

import { getPageHref } from "./product-list-query";

type ProductPaginationProps = {
  currentPage: number;
  limit: number;
  totalPages: number;
};

export function ProductPagination({ currentPage, limit, totalPages }: ProductPaginationProps) {
  const search = useSearch({ from: "/_authenticated/" });
  const navigate = useNavigate({ from: "/" });

  return (
    <InteractivePagination
      currentPage={currentPage}
      totalPages={totalPages}
      getPageHref={(page) => getPageHref(search, page, limit)}
      onPageChange={(page) => {
        void navigate({
          to: "/",
          search: { ...search, skip: (page - 1) * limit },
        });
      }}
    />
  );
}
