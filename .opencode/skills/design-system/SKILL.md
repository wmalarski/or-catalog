---
name: Design System
description: How to work with the project design system under src/components. Use when creating or updating layouts, pages, forms, or UI components - requires reusing existing design system components and generating missing ones with shadcn.
---

The project design system is documented in `src/components/AGENTS.md`. Read that file before making UI changes.

## Workflow

1. Read `src/components/AGENTS.md` and list the files in `src/components/ui/` to see the available primitives.
2. Before creating a new layout, page, or UI element, check whether you can compose it from existing components in `src/components/ui/` (for example `Button`, `Alert`, `Input`, `Label`, `Select`, `Switch`, `Slider`, `Textarea`, `Skeleton`). Reuse or compose existing primitives first; do not duplicate a component that already exists.
3. If the required component does not exist in `src/components/ui/`:
   - Check the shadcn documentation at <https://ui.shadcn.com/docs/components> for the component, its API, and usage examples. This project uses the Radix-based variants.
   - Generate the component with the shadcn CLI, which reads `components.json`:

     ```bash
     pnpm dlx shadcn@latest add <component>
     ```

   - Confirm the generated file lands in `src/components/ui/` and follows the project conventions (unified `radix-ui` imports, `cn` from `cn`, `data-slot` attributes, `lucide-react` icons, named exports).
4. Compose layouts using semantic Tailwind theme tokens (`bg-background`, `bg-card`, `bg-accent`, `text-muted-foreground`, `text-destructive`, etc.) and `cn` for class merging. Use `lucide-react` for icons.
5. Feature-specific components stay in their module (for example `src/modules/product/listing/`) and import primitives from `#/components/ui/<component>`.
6. Use Paraglide messages from `#/integrations/paraglide/messages` for user-facing text, and add new keys to `messages/en.json`.
7. Run `vp check` after UI changes to format, lint, and type check.
