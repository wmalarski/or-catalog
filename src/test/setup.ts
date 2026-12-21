import { afterAll, afterEach, beforeAll } from "vite-plus/test";

import { worker } from "#/integrations/mocks/browser";

import "#/styles.css";

beforeAll(async () => {
  await worker.start({
    onUnhandledFrame: "error",
    quiet: true,
  });
});

afterEach(() => {
  worker.resetHandlers();
});

afterAll(async () => {
  await worker.stop();
});
