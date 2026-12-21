import { useActionState, useId } from "react";
import { useFormStatus } from "react-dom";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { decode } from "decode-formdata";
import { AlertCircleIcon, Loader2Icon } from "lucide-react";
import * as v from "valibot";

import { Alert, AlertTitle } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { m } from "#/integrations/paraglide/messages";

import { loginMutationOptions } from "../services/options";
import { loginSchema } from "../services/schema";

type LoginFormState = {
  error: string | null;
  username: string;
};

const initialState: LoginFormState = {
  error: null,
  username: "",
};

export function LoginForm() {
  const navigate = useNavigate();

  const usernameId = useId();
  const passwordId = useId();

  const loginMutation = useMutation(loginMutationOptions);

  const [state, formAction] = useActionState(
    async (_previousState: LoginFormState, formData: FormData): Promise<LoginFormState> => {
      const data = decode(formData);
      const fallbackUsername = typeof data.username === "string" ? data.username : "";
      const parsed = v.safeParse(loginSchema, data);
      if (!parsed.success) {
        return {
          error: m.login_failed(),
          username: fallbackUsername,
        };
      }

      try {
        await loginMutation.mutateAsync(parsed.output);
        await navigate({ to: "/" });
        return initialState;
      } catch (error) {
        return {
          error: error instanceof Error ? error.message : m.login_failed(),
          username: parsed.output.username,
        };
      }
    },
    initialState,
  );

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">{m.login_title()}</CardTitle>
        <CardDescription>{m.login_subtitle()}</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction}>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor={usernameId}>{m.login_username()}</FieldLabel>
              <Input
                id={usernameId}
                name="username"
                autoComplete="username"
                defaultValue={state.username}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={passwordId}>{m.login_password()}</FieldLabel>
              <Input
                id={passwordId}
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </Field>

            {state.error ? <LoginErrorAlert /> : null}

            <LoginSubmitButton />
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

function LoginErrorAlert() {
  return (
    <Alert variant="destructive">
      <AlertCircleIcon />
      <AlertTitle>{m.login_failed()}</AlertTitle>
    </Alert>
  );
}

function LoginSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} aria-busy={pending}>
      {pending ? <Loader2Icon className="animate-spin" aria-hidden="true" /> : null}
      {m.login_submit()}
    </Button>
  );
}
