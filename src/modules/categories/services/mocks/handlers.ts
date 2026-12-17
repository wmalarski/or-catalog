import { http, HttpResponse } from "msw/http";

import { DUMMY_JSON_ORIGIN } from "#/integrations/mocks/utils";

import { listMockCategories } from "./data";

export const categoriesHandlers = [
  http.get(`${DUMMY_JSON_ORIGIN}/products/categories`, () =>
    HttpResponse.json(listMockCategories()),
  ),
];
