import { http, HttpResponse } from "msw/http";

import { DUMMY_JSON_ORIGIN, readJsonBody } from "#/mocks/utils";

import { authProfile } from "./data";

export const authHandlers = [
  http.post(`${DUMMY_JSON_ORIGIN}/auth/login`, async ({ request }) => {
    const body = await readJsonBody(request);
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!username || !password) {
      return HttpResponse.json({ message: "Invalid credentials" }, { status: 400 });
    }

    return HttpResponse.json({
      id: 1,
      username,
      email: `${username}@example.com`,
      firstName: username[0]!.toUpperCase() + username.slice(1),
      lastName: "User",
      gender: "female",
      image: `https://picsum.photos/seed/${encodeURIComponent(username)}/200/200`,
      accessToken: `mock-access-token-${username}`,
      refreshToken: `mock-refresh-token-${username}`,
    });
  }),

  http.get(`${DUMMY_JSON_ORIGIN}/auth/me`, ({ request }) => {
    const authorization = request.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return HttpResponse.json({ message: "Token not provided" }, { status: 401 });
    }

    const token = authorization.slice("Bearer ".length);
    const username = token.startsWith("mock-access-token-")
      ? token.slice("mock-access-token-".length)
      : undefined;
    return HttpResponse.json(username ? { ...authProfile, username } : authProfile);
  }),
];
