import { createServerFn } from "@tanstack/react-start";

import { authMiddleware } from "#/integrations/session/middleware";
import { fetchProductCategories } from "./server";

export const fetchProductCategoriesServerFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => fetchProductCategories());
