---
name: TanStack Start
description: How TanStack Start, TanStack Router, and TanStack Query are wired in the or-catalog app. Use when adding or changing routes, server functions, API routes, data loading, or router configuration.
---

This project uses [TanStack Start](https://tanstack.com/start), TanStack Router (file-based routing), and TanStack Query. For component and form conventions, see the `react` skill.

## Routing

Routes are files in `src/routes`. The route tree is generated in `src/routeTree.gen.ts` — do not edit it by hand; run `vp build` (also aliased as `pnpm generate-routes`) after route changes.

### Adding A Route

Add a new file in `src/routes`. TanStack generates the route file content for you.

### Adding Links

Import `Link` from `@tanstack/react-router` for SPA navigation:

```tsx
import { Link } from "@tanstack/react-router";

<Link to="/about">About</Link>;
```

Project UI code should usually use the design-system `ButtonLink` (`#/components/ui/button-link`), which wraps `Link`.

More information: [Link documentation](https://tanstack.com/router/v1/docs/framework/react/api/router/linkComponent).

### Using A Layout

The root layout is `src/routes/__root.tsx`; anything added there appears on every route. Route content renders where `{children}` is placed in the route's `shellComponent`.

```tsx
import { HeadContent, Scripts, createRootRoute, Link } from "@tanstack/react-router";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "My App" },
    ],
  }),
  shellComponent: ({ children }) => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <header>
          <nav>
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
          </nav>
        </header>
        {children}
        <Scripts />
      </body>
    </html>
  ),
});
```

The project root route is more involved because of Paraglide URL localization and TanStack Query context; read `src/routes/__root.tsx` before editing it.

More information: [Layouts documentation](https://tanstack.com/router/latest/docs/framework/react/guide/routing-concepts#layouts).

## Server Functions

Server functions use `createServerFn` from `@tanstack/react-start` and let server-side code be called from client components:

```tsx
import { createServerFn } from "@tanstack/react-start";

const getServerTime = createServerFn({
  method: "GET",
}).handler(async () => {
  return new Date().toISOString();
});
```

In this codebase, keep server calls in `src/modules/<module>/services/functions.ts`, with shared TanStack Query options in `services/options.ts`, and use query/mutation options from client components rather than calling server functions in a `useEffect`.

## API Routes

Create API routes with the `server` property in a route definition:

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { json } from "@tanstack/react-start";

export const Route = createFileRoute("/api/hello")({
  server: {
    handlers: {
      GET: () => json({ message: "Hello, World!" }),
    },
  },
});
```

## Data Fetching

Use TanStack Query for server data (`useSuspenseQuery`, query/mutation options from `src/modules/<module>/services/`). Route `loader` functions are also available when data must load before rendering:

```tsx
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/people")({
  loader: async () => {
    const response = await fetch("https://swapi.dev/api/people");
    return response.json();
  },
  component: PeopleComponent,
});

function PeopleComponent() {
  const data = Route.useLoaderData();
  return (
    <ul>
      {data.results.map((person) => (
        <li key={person.name}>{person.name}</li>
      ))}
    </ul>
  );
}
```

Check the [Loader documentation](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading#loader-parameters) for loader parameters.

## Learn More

- [TanStack documentation](https://tanstack.com)
- [TanStack Start documentation](https://tanstack.com/start)
