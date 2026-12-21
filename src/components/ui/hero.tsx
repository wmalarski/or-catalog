import * as React from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { cn } from "cn";

import { ButtonLink } from "#/components/ui/button-link";
import { m } from "#/integrations/paraglide/messages";

function HeroContainer({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="hero-container"
      className={cn("mb-6 flex flex-col gap-2", className)}
      {...props}
    />
  );
}

function HeroHeading({ className, children, ...props }: React.ComponentProps<"h1">) {
  return (
    <h1 data-slot="hero-heading" className={cn("text-3xl font-bold", className)} {...props}>
      {children}
    </h1>
  );
}

function HeroDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="hero-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

type HeroHomeLinkProps = Omit<React.ComponentProps<typeof Link>, "to" | "children"> & {
  children?: React.ReactNode;
};

function HeroHomeLink({ className, children, ...props }: HeroHomeLinkProps) {
  return (
    <ButtonLink
      to="/"
      variant="link"
      data-slot="hero-home-link"
      className={cn("w-fit px-0", className)}
      {...props}
    >
      <ArrowLeftIcon />
      {children ?? m.products_back_to_list()}
    </ButtonLink>
  );
}

const Hero = {
  Container: HeroContainer,
  Description: HeroDescription,
  Heading: HeroHeading,
  HomeLink: HeroHomeLink,
};

export { Hero };
