# Design System

The design system lives in `src/components`. It is built with [shadcn/ui](https://ui.shadcn.com) (Tailwind CSS v4, New York v4 style).

## Structure

- `src/components/ui/` — reusable shadcn/ui primitives. These are the building blocks for all layouts and features.
- Feature-specific components belong in their module under `src/modules/<module>/` (for example `src/modules/product/listing/`), and should compose primitives from `src/components/ui/` instead of re-implementing them.
- `src/styles.css` defines the Tailwind v4 theme tokens (CSS variables such as `--primary`, `--muted`, `--accent`, `--card`, `--destructive`).

## Installed Components

| Component  | Import                        | Notes                                                                 |
| ---------- | ----------------------------- | --------------------------------------------------------------------- |
| Alert      | `#/components/ui/alert`       | `Alert`, `AlertTitle`, `AlertDescription`, `AlertAction`              |
| Button     | `#/components/ui/button`      | `Button`, `buttonVariants` (`variant`, `size`, `render`)              |
| ButtonLink | `#/components/ui/button-link` | TanStack Router `Link` styled with `buttonVariants`                   |
| Card       | `#/components/ui/card`        | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, etc.            |
| Drawer     | `#/components/ui/drawer`      | Base UI Drawer primitives                                             |
| Field      | `#/components/ui/field`       | `Field`, `FieldLabel`, `FieldGroup`, `FieldError`, etc.               |
| Hero       | `#/components/ui/hero`        | `Hero.Container`, `Hero.Heading`, `Hero.Description`, `Hero.HomeLink` |
| Input      | `#/components/ui/input`       |                                                                       |
| Label      | `#/components/ui/label`       |                                                                       |
| Pagination | `#/components/ui/pagination`  | `Pagination`, `InteractivePagination`, `PaginationContent`, etc.      |
| Select     | `#/components/ui/select`      | Base UI Select primitives                                             |
| Separator  | `#/components/ui/separator`   | Base UI Separator                                                     |
| Skeleton   | `#/components/ui/skeleton`    | Loading placeholders                                                  |
| Slider     | `#/components/ui/slider`      | Base UI Slider                                                        |
| Switch     | `#/components/ui/switch`      | Base UI Switch                                                        |
| Textarea   | `#/components/ui/textarea`    |                                                                       |
| Toast      | `#/components/ui/toast`       | `Toaster`, `toast` manager, Base UI Toast primitives                  |

Check this list and `src/components/ui/` before building anything new.

## Conventions

- Import UI primitives from `#/components/ui/<component>`.
- Use the `cn` helper from the `cn` package to merge Tailwind classes.
- Use semantic theme classes (`bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`, `bg-accent`, `border`, `bg-primary`, `text-destructive`, etc.) instead of hard-coded colors so light and dark themes keep working.
- Keep generated components in the shadcn style: `React.ComponentProps<"...">` typing, `data-slot` attributes, named function declarations, and `export { Component }` at the bottom. Do not rewrite generated primitives into default exports.
- Use `lucide-react` for icons.
- Base UI primitives come from `@base-ui/react` subpath imports (for example `import { Select as SelectPrimitive } from "@base-ui/react/select"`), not individual `@base-ui/*` packages.
- Use Base UI `render` props instead of Radix `asChild`, and Base UI data attributes (`data-open`, `data-closed`, `data-checked`, `data-unchecked`, `data-highlighted`, `data-disabled`, etc.) for styling states.
- All user-facing text in layouts should use Paraglide messages from `#/integrations/paraglide/messages`.

## Adding New Components

1. Search `src/components/ui/` and the installed list above first — reuse or compose existing components whenever possible.
2. If the needed component does not exist, check the shadcn documentation at <https://ui.shadcn.com/docs/components> for the right component and API (this project uses the Base UI components).
3. Generate the component with the shadcn CLI rather than writing it from scratch:

   ```bash
   pnpm dlx shadcn@latest add <component>
   ```

   The CLI reads `components.json` and writes into `src/components/ui/` using the project aliases (`#/components`, `#/lib`, `#/hooks`), `cn` helper, and `lucide-react` icons.

4. Review the generated file to ensure it matches the conventions above, then run `vp check`.

## Layout Guidelines

- Before creating a new layout or view, check whether existing primitives can satisfy it. Prefer composing `Button`, `Alert`, `Select`, `Input`, `Skeleton`, etc. over creating new primitives.
- Keep page/section layout classes in the feature component (flex/grid spacing, responsive breakpoints); keep reusable visual behavior inside `src/components/ui/`.
- Provide loading states with `Skeleton` and preserve accessible attributes (`role="status"`, `aria-busy`, labels) around them.
