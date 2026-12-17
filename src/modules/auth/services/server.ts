import { fetchDummyJson } from "#/integrations/dummy-json/fetch";
import { loginResponseSchema, type LoginArgs } from "./schema";

export const loginMutation = ({ password, username }: LoginArgs) => {
  return fetchDummyJson({
    path: "/auth/login",
    schema: loginResponseSchema,
    options: {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ password, username }),
    },
  });
};
