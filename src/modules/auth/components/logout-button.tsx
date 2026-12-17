import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { LogOutIcon } from "lucide-react";

import { Button } from "#/components/ui/button";
import { m } from "#/integrations/paraglide/messages";

import { logoutMutationOptions } from "../services/options";

export function LogoutButton() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logoutMutation = useMutation(logoutMutationOptions);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      return;
    }

    queryClient.clear();
    await navigate({ to: "/login" });
  };

  return (
    <Button
      variant="outline"
      size="sm"
      className="fixed top-4 right-4 z-10"
      disabled={logoutMutation.isPending}
      onClick={() => {
        void handleLogout();
      }}
    >
      <LogOutIcon />
      {m.logout_button()}
    </Button>
  );
}
