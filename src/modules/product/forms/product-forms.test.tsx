import { createRoute } from "@tanstack/react-router";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { page } from "vite-plus/test/browser/context";

import { m } from "#/integrations/paraglide/messages";
import {
  OptimisticProductStoreProvider,
  createOptimisticProductStore,
} from "#/modules/product/contexts/optimistic-product-store";
import { createProductServerFn, updateProductServerFn } from "#/modules/product/services/functions";
import { findMockProduct, resetMockProducts } from "#/modules/product/services/mocks/data";
import { expectNoAccessibilityViolations } from "#/test/a11y";
import { createTestRouter, renderWithRouter } from "#/test/router-utils";

import { CreateProductForm } from "./create-product-form";
import { EditProductForm } from "./edit-product-form";

vi.mock(
  "#/modules/product/services/functions",
  () => import("#/modules/product/services/mocks/functions"),
);
vi.mock(
  "#/modules/categories/services/functions",
  () => import("#/modules/categories/services/mocks/functions"),
);

const EDIT_PRODUCT_ID = 1;
const EDIT_PRODUCT_TITLE = "Essence Mascara Lash Princess";

function createProductFormsRouter(initialPath: string) {
  const store = createOptimisticProductStore();

  const router = createTestRouter((rootRoute) => {
    const productsRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: "/",
      component: () => (
        <main className="p-8">
          <h1>{m.products_title()}</h1>
        </main>
      ),
    });

    const newProductRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: "/products/new",
      component: () => (
        <main className="mx-auto max-w-2xl p-8">
          <h1>{m.products_new_title()}</h1>
          <OptimisticProductStoreProvider store={store}>
            <CreateProductForm />
          </OptimisticProductStoreProvider>
        </main>
      ),
    });

    const editProductRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: "/products/$id/edit",
      component: function EditProductRouteComponent() {
        const { id } = editProductRoute.useParams();
        const productId = Number(id);
        const product =
          store.getSnapshot().context.createdProducts.find((item) => item.id === productId) ??
          findMockProduct(productId);

        if (!product) {
          return <h1>Product not found</h1>;
        }

        return (
          <main className="mx-auto max-w-2xl p-8">
            <h1>{m.products_edit_title()}</h1>
            <OptimisticProductStoreProvider store={store}>
              <EditProductForm product={product} />
            </OptimisticProductStoreProvider>
          </main>
        );
      },
    });

    return [productsRoute, newProductRoute, editProductRoute];
  }, initialPath);

  return { router, store };
}

async function renderCreateProductForm() {
  const { router, store } = createProductFormsRouter("/products/new");
  await renderWithRouter(router);

  await expect.element(page.getByLabelText(m.products_form_title())).toBeInTheDocument();
  await expect.element(page.getByLabelText(m.products_form_category())).toBeInTheDocument();

  return { router, store };
}

async function renderEditProductForm() {
  const { router, store } = createProductFormsRouter(`/products/${EDIT_PRODUCT_ID}/edit`);
  await renderWithRouter(router);

  await expect.element(page.getByLabelText(m.products_form_title())).toBeInTheDocument();
  await expect.element(page.getByLabelText(m.products_form_category())).toBeInTheDocument();

  return { router, store };
}

beforeEach(() => {
  sessionStorage.clear();
  resetMockProducts();
  vi.mocked(createProductServerFn).mockClear();
  vi.mocked(updateProductServerFn).mockClear();
});

describe("CreateProductForm", () => {
  it("renders without accessibility violations", async () => {
    await renderCreateProductForm();

    const results = await expectNoAccessibilityViolations();
    expect(results.violations).toHaveLength(0);
  });

  it("creates a product and navigates back to the product list", async () => {
    const { router, store } = await renderCreateProductForm();

    await page.getByLabelText(m.products_form_title()).fill("Accessible headphones");
    await page.getByLabelText(m.products_form_price()).fill("149.99");
    await page.getByLabelText(m.products_form_description()).fill("Comfortable headphones.");
    await page.getByLabelText(m.products_form_images()).fill("https://example.com/headphones.jpg");
    await page.getByLabelText(m.products_form_category()).click();
    await page.getByRole("option", { name: "Laptops" }).click();
    await page.getByRole("button", { name: m.products_form_submit() }).click();

    await expect
      .element(page.getByRole("heading", { name: m.products_title() }))
      .toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/");
    expect(createProductServerFn).toHaveBeenCalledWith({
      data: {
        title: "Accessible headphones",
        price: 149.99,
        description: "Comfortable headphones.",
        images: ["https://example.com/headphones.jpg"],
        category: "laptops",
      },
    });
    expect(store.getSnapshot().context.createdProducts).toEqual([
      expect.objectContaining({ title: "Accessible headphones" }),
    ]);

    const toast = page.getByRole("dialog", { name: m.products_create_success_title() });
    await expect.element(toast).toBeInTheDocument();
    await expect
      .element(toast)
      .toMatchTextContent(
        m.products_create_success_description({ title: "Accessible headphones" }),
      );
  });

  it("shows an error toast and keeps the form values when creation fails", async () => {
    vi.mocked(createProductServerFn).mockRejectedValueOnce(new Error("Catalog unavailable"));
    const { router } = await renderCreateProductForm();

    await page.getByLabelText(m.products_form_title()).fill("Accessible headphones");
    await page.getByLabelText(m.products_form_price()).fill("149.99");
    await page.getByRole("button", { name: m.products_form_submit() }).click();

    const toast = page.getByRole("alertdialog", {
      name: m.products_form_error_title(),
      includeHidden: true,
    });
    await expect.element(toast).toBeInTheDocument();
    await expect.element(toast).toMatchTextContent("Catalog unavailable");
    await expect
      .element(page.getByLabelText(m.products_form_title()))
      .toHaveValue("Accessible headphones");
    expect(router.state.location.pathname).toBe("/products/new");
  });
});

describe("EditProductForm", () => {
  it("renders without accessibility violations", async () => {
    await renderEditProductForm();

    const results = await expectNoAccessibilityViolations();
    expect(results.violations).toHaveLength(0);
  });

  it("updates a product from the optimistic product store without calling the server", async () => {
    const createdProductId = 101;
    const { router, store } = createProductFormsRouter(`/products/${createdProductId}/edit`);

    store.trigger.productCreated({
      product: {
        id: createdProductId,
        title: "Locally created product",
        price: 5,
        description: "Stored only in the optimistic product store.",
        images: ["https://example.com/product.jpg"],
        category: "beauty",
      },
    });

    await renderWithRouter(router);

    await expect
      .element(page.getByLabelText(m.products_form_title()))
      .toHaveValue("Locally created product");

    await page.getByLabelText(m.products_form_title()).fill("Updated locally created product");
    await page.getByRole("button", { name: m.products_edit_submit() }).click();

    await expect
      .element(page.getByRole("heading", { name: m.products_title() }))
      .toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/");
    expect(updateProductServerFn).not.toHaveBeenCalled();
    expect(store.getSnapshot().context.createdProducts).toEqual([
      expect.objectContaining({
        id: createdProductId,
        title: "Updated locally created product",
        price: 5,
      }),
    ]);

    const toast = page.getByRole("dialog", { name: m.products_edit_success_title() });
    await expect.element(toast).toBeInTheDocument();
    await expect
      .element(toast)
      .toMatchTextContent(
        m.products_edit_success_description({ title: "Updated locally created product" }),
      );
  });

  it("shows an error toast and keeps the form when the update request fails", async () => {
    vi.mocked(updateProductServerFn).mockRejectedValueOnce(new Error("Could not save product"));
    const { router, store } = await renderEditProductForm();

    await page.getByLabelText(m.products_form_title()).fill("Updated mascara");
    await page.getByRole("button", { name: m.products_edit_submit() }).click();

    const toast = page.getByRole("alertdialog", {
      name: m.products_edit_error_title(),
      includeHidden: true,
    });
    await expect.element(toast).toBeInTheDocument();
    await expect.element(toast).toMatchTextContent("Could not save product");
    await expect
      .element(page.getByLabelText(m.products_form_title()))
      .toHaveValue("Updated mascara");
    expect(store.getSnapshot().context.updatedProducts).toEqual({});
    expect(router.state.location.pathname).toBe(`/products/${EDIT_PRODUCT_ID}/edit`);
  });

  it("updates a product and navigates back to the product list", async () => {
    const { router, store } = await renderEditProductForm();

    await expect
      .element(page.getByLabelText(m.products_form_title()))
      .toHaveValue(EDIT_PRODUCT_TITLE);

    await page.getByLabelText(m.products_form_title()).fill("Updated mascara");
    await page.getByLabelText(m.products_form_price()).fill("12.5");
    await page.getByRole("button", { name: m.products_edit_submit() }).click();

    await expect
      .element(page.getByRole("heading", { name: m.products_title() }))
      .toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/");
    expect(updateProductServerFn).toHaveBeenCalledWith({
      data: expect.objectContaining({
        id: EDIT_PRODUCT_ID,
        title: "Updated mascara",
        price: 12.5,
      }),
    });
    expect(store.getSnapshot().context.updatedProducts[EDIT_PRODUCT_ID]).toMatchObject({
      title: "Updated mascara",
      price: 12.5,
    });

    const toast = page.getByRole("dialog", { name: m.products_edit_success_title() });
    await expect.element(toast).toBeInTheDocument();
    await expect
      .element(toast)
      .toMatchTextContent(m.products_edit_success_description({ title: "Updated mascara" }));
  });
});
