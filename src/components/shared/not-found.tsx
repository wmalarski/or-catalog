import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon, SearchXIcon } from "lucide-react";

import { buttonVariants } from "#/components/ui/button";
import { m } from "#/integrations/paraglide/messages";

export function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8 text-center">
      <div className="flex flex-col items-center gap-3">
        <SearchXIcon className="size-12 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm font-medium tracking-widest text-muted-foreground">404</p>
        <h1 className="text-3xl font-bold">{m.not_found_title()}</h1>
        <p className="max-w-md text-sm text-muted-foreground">{m.not_found_description()}</p>
      </div>
      <Link to="/" className={buttonVariants({ variant: "outline" })}>
        <ArrowLeftIcon />
        {m.not_found_back_home()}
      </Link>
    </main>
  );
}
