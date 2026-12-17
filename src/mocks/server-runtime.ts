import { getResponse } from "msw/utils/get-response";

import { handlers } from "./handlers";

type MswRequestHandler = Parameters<typeof getResponse>[0][number];

type MswServerState = {
  handlers: MswRequestHandler[];
  installed: boolean;
};

const globalState = globalThis as typeof globalThis & {
  __orCatalogMswServer?: MswServerState;
};

const getState = (): MswServerState => {
  if (!globalState.__orCatalogMswServer) {
    globalState.__orCatalogMswServer = { handlers, installed: false };
  }
  return globalState.__orCatalogMswServer;
};

/**
 * MSW's Node interceptor relies on Node.js APIs that may be unavailable in
 * non-Node server runtimes. Instead, match requests against the same shared
 * MSW handlers using the runtime-agnostic `getResponse` API.
 */
export const startMswServer = (): void => {
  const state = getState();
  state.handlers = handlers;

  if (state.installed) return;
  state.installed = true;

  const originalFetch = globalThis.fetch.bind(globalThis);

  globalThis.fetch = async (input, init) => {
    const request = new Request(input, init);
    const mockedResponse = await getResponse(state.handlers, request);

    if (mockedResponse) {
      console.info(`[MSW] ${request.method} ${request.url} -> ${mockedResponse.status}`);
      return mockedResponse;
    }

    return originalFetch(input, init);
  };
};
