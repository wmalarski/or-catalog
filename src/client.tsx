import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { StartClient } from "@tanstack/react-start/client";

const enableMocking = async () => {
  if (!import.meta.env.DEV) return;

  const { worker } = await import("./integrations/mocks/browser");
  await worker.start({ onUnhandledFrame: "bypass" });
};

const startApp = () => {
  startTransition(() => {
    hydrateRoot(
      document,
      <StrictMode>
        <StartClient />
      </StrictMode>,
    );
  });
};

void enableMocking().then(startApp);
