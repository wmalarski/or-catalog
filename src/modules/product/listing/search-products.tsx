import { useId, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { SearchIcon } from "lucide-react";

import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { useDebounce } from "#/hooks/use-debounce";
import { m } from "#/integrations/paraglide/messages";

import { updateProductListQuery } from "./product-list-query";

const SEARCH_DEBOUNCE_MS = 300;

export function SearchProducts() {
  const id = useId();
  const search = useSearch({ from: "/_authenticated/" });
  const navigate = useNavigate({ from: "/" });

  const currentQuery = search.q ?? "";
  const [query, setQuery] = useState(currentQuery);
  const [previousQuery, setPreviousQuery] = useState(currentQuery);
  const [lastSubmittedQuery, setLastSubmittedQuery] = useState(currentQuery);

  if (currentQuery !== previousQuery) {
    setPreviousQuery(currentQuery);

    if (currentQuery !== lastSubmittedQuery) {
      setLastSubmittedQuery(currentQuery);
      setQuery(currentQuery);
    }
  }

  useDebounce(query, SEARCH_DEBOUNCE_MS, (debouncedQuery) => {
    const nextQuery = debouncedQuery.trim();
    if (nextQuery === (search.q ?? "")) {
      return;
    }

    setLastSubmittedQuery(nextQuery);

    void navigate({
      to: "/",
      search: updateProductListQuery(search, { q: nextQuery || undefined }),
    });
  });

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{m.products_filter_title_label()}</Label>
      <div className="relative">
        <SearchIcon
          aria-hidden="true"
          className="
            pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2
            text-muted-foreground
          "
        />
        <Input
          id={id}
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={m.products_filter_title_placeholder()}
          className="pl-9"
        />
      </div>
    </div>
  );
}
