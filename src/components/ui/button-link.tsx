import * as React from "react";
import { createLink, type LinkComponent } from "@tanstack/react-router";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";

import { buttonVariants } from "#/components/ui/button";

type ButtonLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> &
  VariantProps<typeof buttonVariants>;

const ButtonLinkComponent = React.forwardRef<HTMLAnchorElement, ButtonLinkProps>(
  ({ className, variant = "default", size = "default", children, ...props }, ref) => {
    return (
      <a
        ref={ref}
        data-slot="button-link"
        data-variant={variant}
        data-size={size}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {children}
      </a>
    );
  },
);

const CreatedButtonLink = createLink(ButtonLinkComponent);

const ButtonLink: LinkComponent<typeof ButtonLinkComponent> = (props) => {
  return <CreatedButtonLink {...props} />;
};

export { ButtonLink };
