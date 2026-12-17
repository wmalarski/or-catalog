import { mutationOptions } from "@tanstack/react-query";
import { loginMutationSeverFn } from "./functions";
import type { LoginArgs } from "./schema";

export const loginMutationOptions = mutationOptions({
  mutationKey: ["auth", "login"],
  mutationFn: async (variables: LoginArgs) => {
    return loginMutationSeverFn({ data: variables });
  },
});
