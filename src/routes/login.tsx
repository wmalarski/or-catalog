import { createFileRoute } from "@tanstack/react-router";

import { LoginForm } from "#/modules/auth/components/login-form";
import { m } from "#/integrations/paraglide/messages";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <div className="w-full max-w-sm rounded-lg border p-6 shadow-sm">
        <h1 className="mb-1 text-2xl font-bold">{m.login_title()}</h1>
        <p className="mb-6 text-sm text-muted-foreground">{m.login_subtitle()}</p>
        <LoginForm />
      </div>
    </main>
  );
}
