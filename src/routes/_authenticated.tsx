import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import { isAuthenticatedServerFn } from "#/modules/auth/services/functions";
import { LogoutButton } from "#/modules/auth/components/logout-button";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => {
    const isAuthenticated = await isAuthenticatedServerFn();

    if (!isAuthenticated) {
      throw redirect({ to: "/login" });
    }
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return (
    <>
      <LogoutButton />
      <Outlet />
    </>
  );
}
