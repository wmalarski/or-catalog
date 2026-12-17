import { mutationOptions } from "@tanstack/react-query";
import { loginMutationSeverFn, logoutMutationServerFn } from "./functions";
import type { LoginArgs } from "./schema";

export const loginMutationOptions = mutationOptions({
  mutationKey: ["auth", "login"],
  mutationFn: async (variables: LoginArgs) => {
    return loginMutationSeverFn({ data: variables });
  },
});

export const logoutMutationOptions = mutationOptions({
  mutationKey: ["auth", "logout"],
  mutationFn: async () => {
    return logoutMutationServerFn();
  },
});
