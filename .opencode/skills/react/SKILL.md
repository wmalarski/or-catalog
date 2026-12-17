---
name: React
description: How to write React in the or-catalog codebase. Use when creating or updating React components, forms, or client interactions - requires React 19 async form/action features, no useEffect, and splitting components by responsibility rather than line count.
---

This project uses React 19 with TanStack Start, TanStack Router, and TanStack Query, plus the design system documented in `src/components/AGENTS.md` (see the `design-system` skill for UI work).

## Component boundaries

There is no line-count limit for the component size. Split a view when it has more than one job, not when it crosses a number. A component should have one reason to change: a form, a row, a toolbar, an empty state, an error banner.

- Keep a component focused on one responsibility.
- Split out an error banner, submit button, row, skeleton, empty state, or toolbar when it is a distinct concern.
- When splitting components, it is ok to keep them in the same file when they are not used outside of that file; only create a separate file when the component is reused elsewhere or belongs to a separate module/folder.
- Put feature components under `src/modules/<module>/components/` (or a feature folder such as `src/modules/product/listing/`). Shared primitives belong in `src/components/ui/`; shared cross-feature pieces belong in `src/components/shared/`.
- Compose design-system primitives instead of re-implementing markup. Use `lucide-react` icons and Paraglide messages from `#/integrations/paraglide/messages` for user-facing text.

## Prefer React 19 async features

Use React 19's form and async primitives instead of rolling manual submit/pending/error state.

### Forms: `<form action>` + `useActionState`

- Use `<form action={formAction}>` with `useActionState` for form submissions. Do not use `onSubmit` with `preventDefault` plus manual loading booleans.
- Always decode submitted `FormData` with `decode` from `decode-formdata` before validating or reading fields. Do not read fields manually with `formData.get()`.
- Validate the decoded values with the module's schema (for example Valibot in `services/schema.ts`), and return a typed state object from the action.
- Return errors as action state so the UI can render an error banner. On success, navigate or revalidate.
- Preserve user input after an error by returning it in action state and passing it back as `defaultValue`.
- Keep server calls in `src/modules/<module>/services/` using `createServerFn` (`functions.ts`) and shared TanStack Query options (`options.ts`). Client components use the existing `useMutation`/`useSuspenseQuery` options.

```tsx
import { decode } from "decode-formdata";

const [state, formAction] = useActionState(
  async (_previousState: FormState, formData: FormData): Promise<FormState> => {
    const data = decode(formData);
    const parsed = v.safeParse(loginSchema, data);
    if (!parsed.success) {
      return { error: "...", value: ... };
    }

    try {
      await mutation.mutateAsync(parsed.output);
      await navigate({ to: "/" });
      return initialState;
    } catch (error) {
      return { error: error instanceof Error ? error.message : "...", value: ... };
    }
  },
  initialState,
);

return <form action={formAction}>...</form>;
```

### Submit buttons: `useFormStatus`

Use `useFormStatus` in a component rendered inside the `<form>` for pending submit state (`const { pending } = useFormStatus()`), and disable the submit button while `pending`. Pair it with `disabled={pending}` on the design-system `Button`.

### Other async UI

- Use `useTransition` / `startTransition` for non-form async updates and `useOptimistic` for optimistic UI.
- Use `use(promise)` with `<Suspense>` and `useSuspenseQuery` for data reading; provide a `Skeleton` fallback with `role="status"` and `aria-busy`.
- Handle async failures with local error state or an `ErrorBoundary` and an `Alert` banner.

## Avoid `useEffect`

Do not use `useEffect` in components.

- Derive values during render instead of syncing state in an effect.
- Perform side effects in event handlers, form actions, or mutation callbacks.
- Fetch and cache server data with TanStack Query (`useSuspenseQuery`, query/mutation options) and route loaders.
- Use `useActionState`, `useTransition`, and `useOptimistic` for async state.
- Use refs and callbacks for imperative DOM or third-party integration.
- If an external library truly requires an effect, isolate that integration under `src/integrations/` and document why it cannot be avoided.

## Code conventions

- Use named function declarations and named exports for components.
- Use `type` imports (`import type { ReactNode } from "react"`) and explicit prop types.
- Import via the `#/` alias (for example `#/components/ui/button`, `#/integrations/paraglide/messages`).
- Use `useId()` for input ids and connect `Label` with `htmlFor`/`id`; keep `name` attributes on fields used with `FormData`.
- Use semantic Tailwind theme tokens (`bg-card`, `text-muted-foreground`, `text-destructive`, etc.) and `cn` from `#/lib/utils` (or `cn` package) for class merging.
- Run `vp check` after changes to format, lint, and type check.
