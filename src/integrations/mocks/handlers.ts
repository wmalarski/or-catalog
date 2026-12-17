import { authHandlers } from "#/modules/auth/services/mocks/handlers";
import { categoriesHandlers } from "#/modules/categories/services/mocks/handlers";
import { productHandlers } from "#/modules/product/services/mocks/handlers";

export const handlers = [...authHandlers, ...categoriesHandlers, ...productHandlers];
