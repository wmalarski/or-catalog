import { Outlet, createRoute } from "@tanstack/react-router";
import { http, HttpResponse } from "msw/http";
import * as v from "valibot";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { page } from "vite-plus/test/browser/context";

import { worker } from "#/integrations/mocks/browser";
import { m } from "#/integrations/paraglide/messages";
import {
  OptimisticProductStoreProvider,
  createOptimisticProductStore,
} from "#/modules/product/contexts/optimistic-product-store";
import { EditProductForm } from "#/modules/product/forms/edit-product-form";
import { deleteProductServerFn, fetchProductsServerFn } from "#/modules/product/services/functions";
import { findMockProduct, resetMockProducts } from "#/modules/product/services/mocks/data";
import { fetchProductsSchema } from "#/modules/product/services/schema";
import { expectNoAccessibilityViolations } from "#/test/a11y";
import { createTestRouter, renderWithRouter } from "#/test/router-utils";

import "#/styles.css";

import { ProductListingSection } from "./product-listing-section";

vi.mock(
  "#/modules/product/services/functions",
  () => import("#/modules/product/services/mocks/functions"),
);
vi.mock(
  "#/modules/categories/services/functions",
  () => import("#/modules/categories/services/mocks/functions"),
);

function createProductListingRouter(optimisticProductStore = createOptimisticProductStore()) {
  const router = createTestRouter((rootRoute) => {
    const authenticatedRoute = createRoute({
      getParentRoute: () => rootRoute,
      id: "/_authenticated",
      component: () => <Outlet />,
    });

    const indexRoute = createRoute({
      getParentRoute: () => authenticatedRoute,
      path: "/",
      validateSearch: v.union([fetchProductsSchema]),
      component: () => (
        <main className="p-8">
          <OptimisticProductStoreProvider store={optimisticProductStore}>
            <ProductListingSection />
          </OptimisticProductStoreProvider>
        </main>
      ),
    });

    const newProductRoute = createRoute({
      getParentRoute: () => authenticatedRoute,
      path: "/products/new",
      component: () => null,
    });

    const editProductRoute = createRoute({
      getParentRoute: () => authenticatedRoute,
      path: "/products/$id/edit",
      component: function EditProductRouteComponent() {
        const { id } = editProductRoute.useParams();
        const productId = Number(id);
        const product =
          optimisticProductStore
            .getSnapshot()
            .context.createdProducts.find((item) => item.id === productId) ??
          findMockProduct(productId);

        if (!product) {
          return <h1>Product not found</h1>;
        }

        return (
          <main className="mx-auto max-w-2xl p-8">
            <OptimisticProductStoreProvider store={optimisticProductStore}>
              <EditProductForm key={product.id} product={product} />
            </OptimisticProductStoreProvider>
          </main>
        );
      },
    });

    return [authenticatedRoute.addChildren([indexRoute, newProductRoute, editProductRoute])];
  });

  return { router, optimisticProductStore };
}

async function renderProductListing(optimisticProductStore = createOptimisticProductStore()) {
  const { router } = createProductListingRouter(optimisticProductStore);
  const { queryClient } = await renderWithRouter(router);

  await expect
    .element(page.getByRole("heading", { name: "Essence Mascara Lash Princess" }))
    .toBeInTheDocument();

  return { router, optimisticProductStore, queryClient };
}

function getProductTitles(): string[] {
  return page
    .getByRole("listitem")
    .getByRole("heading", { level: 2 })
    .elements()
    .map((element) => element.textContent?.trim() ?? "");
}

beforeEach(() => {
  sessionStorage.clear();
  resetMockProducts();
  vi.mocked(deleteProductServerFn).mockClear();
  vi.mocked(fetchProductsServerFn).mockClear();
  worker.use(http.get("https://picsum.photos/**", () => new HttpResponse(null, { status: 200 })));
});

describe("ProductListing", () => {
  it("renders without accessibility violations", async () => {
    await renderProductListing();

    const results = await expectNoAccessibilityViolations();
    expect(results.violations).toHaveLength(0);
  });

  it("removes a product from the list after confirming deletion", async () => {
    await renderProductListing();

    await page.getByRole("button", { name: "Delete Essence Mascara Lash Princess" }).click();

    const dialog = page.getByRole("alertdialog");
    await expect.element(dialog).toBeInTheDocument();

    await expectNoAccessibilityViolations();

    await dialog.getByRole("button", { name: "Delete product" }).click();

    await expect
      .element(page.getByRole("heading", { name: "Essence Mascara Lash Princess" }))
      .not.toBeInTheDocument();
    await expect
      .element(page.getByRole("heading", { name: "Knives Set Stainless Steel" }))
      .toBeInTheDocument();

    const toast = page.getByRole("dialog", { name: m.products_delete_success_title() });
    await expect.element(toast).toBeInTheDocument();
    await expect
      .element(toast)
      .toMatchTextContent(
        m.products_delete_success_description({ title: "Essence Mascara Lash Princess" }),
      );
  });

  it("keeps the product and shows an error toast when deletion fails", async () => {
    vi.mocked(deleteProductServerFn).mockRejectedValueOnce(new Error("Delete unavailable"));
    await renderProductListing();

    await page.getByRole("button", { name: "Delete Essence Mascara Lash Princess" }).click();

    const dialog = page.getByRole("alertdialog");
    await expect.element(dialog).toBeInTheDocument();

    await dialog.getByRole("button", { name: "Delete product" }).click();

    const toast = page.getByRole("alertdialog", {
      name: m.products_delete_error_title(),
      includeHidden: true,
    });
    await expect.element(toast).toBeInTheDocument();
    await expect.element(toast).toMatchTextContent("Delete unavailable");
    await expect.element(dialog).toBeInTheDocument();
    await expect
      .element(
        page.getByRole("heading", {
          name: "Essence Mascara Lash Princess",
          includeHidden: true,
        }),
      )
      .toBeInTheDocument();
  });

  it("removes a product created in the optimistic product store", async () => {
    const store = createOptimisticProductStore();
    store.trigger.productCreated({
      product: {
        id: 101,
        title: "Locally created product",
        price: 5,
        category: "beauty",
      },
    });

    await renderProductListing(store);
    await expect
      .element(page.getByRole("heading", { name: "Locally created product" }))
      .toBeInTheDocument();

    await page.getByRole("button", { name: "Delete Locally created product" }).click();

    const dialog = page.getByRole("alertdialog");
    await expect.element(dialog).toBeInTheDocument();

    await dialog.getByRole("button", { name: "Delete product" }).click();

    await expect
      .element(page.getByRole("heading", { name: "Locally created product" }))
      .not.toBeInTheDocument();
    expect(store.getSnapshot().context.createdProducts).toEqual([]);
    expect(store.getSnapshot().context.updatedProducts).toEqual({});

    const toast = page.getByRole("dialog", { name: m.products_delete_success_title() });
    await expect.element(toast).toBeInTheDocument();
    await expect
      .element(toast)
      .toMatchTextContent(
        m.products_delete_success_description({ title: "Locally created product" }),
      );
  });

  it("changes the product order when the sort changes", async () => {
    const { router } = await renderProductListing();

    await page.getByLabelText("Sort by").click();
    await page.getByRole("option", { name: "Price ascending" }).click();

    await expect
      .poll(getProductTitles)
      .toEqual([
        "Fresh Red Apples",
        "Golden Cooking Oil",
        "Eco Bamboo Spatula",
        "Essence Mascara Lash Princess",
        "Premium Beef Steak",
        "Powder Canister",
        "Eyeshadow Palette with Mirror",
        "Hand Blender Pro",
      ]);
    expect(router.state.location.search).toMatchObject({ sortBy: "price", order: "asc" });

    await page.getByLabelText("Sort by").click();
    await page.getByRole("option", { name: "Price descending" }).click();

    await expect
      .poll(getProductTitles)
      .toEqual([
        "Annibale Colombo Sofa",
        "Apple MacBook Pro 14 Inch",
        "iPhone 15 Pro",
        "Asus Zenbook 14",
        "Samsung Galaxy S24",
        "Lenovo Yoga 360",
        "Google Pixel 8",
        "Prada Women Bag",
      ]);
    expect(router.state.location.search).toMatchObject({ sortBy: "price", order: "desc" });
  });

  it("updates the product list as the search query is typed", async () => {
    const { router } = await renderProductListing();

    await page.getByRole("textbox", { name: "Title" }).fill("Chanel");

    await expect.poll(getProductTitles).toEqual(["Chanel Coco Noir Eau De"]);
    expect(router.state.location.search).toMatchObject({ q: "Chanel" });
  });

  it("removes a product edited out of the active filter and keeps it removed after refetching", async () => {
    const { router, queryClient } = await renderProductListing();

    await page.getByRole("button", { name: m.products_filter_trigger() }).click();
    await page.getByLabelText(m.products_form_category()).click();
    await page.getByRole("option", { name: "Beauty" }).click();
    await page.getByRole("button", { name: m.products_filter_apply() }).click();

    await expect
      .poll(getProductTitles)
      .toEqual([
        "Essence Mascara Lash Princess",
        "Eyeshadow Palette with Mirror",
        "Powder Canister",
      ]);
    expect(router.state.location.search).toMatchObject({ category: "beauty" });

    await page
      .getByRole("link", {
        name: m.products_edit_trigger({ title: "Essence Mascara Lash Princess" }),
      })
      .click();

    await expect
      .element(page.getByLabelText(m.products_form_title()))
      .toHaveValue("Essence Mascara Lash Princess");
    expect(router.state.location.pathname).toBe("/products/1/edit");
    expect(router.state.location.search).toMatchObject({ category: "beauty" });

    await page.getByLabelText(m.products_form_category()).click();
    await page.getByRole("option", { name: "Laptops" }).click();
    await page.getByRole("button", { name: m.products_edit_submit() }).click();

    await expect.poll(() => router.state.location.pathname).toBe("/");
    expect(router.state.location.search).toMatchObject({ category: "beauty" });
    await expect
      .poll(getProductTitles)
      .toEqual(["Eyeshadow Palette with Mirror", "Powder Canister"]);
    await expect
      .element(page.getByRole("heading", { name: "Essence Mascara Lash Princess" }))
      .not.toBeInTheDocument();

    const fetchCallsBeforeRefetch = vi.mocked(fetchProductsServerFn).mock.calls.length;
    await queryClient.refetchQueries({ queryKey: ["products"] });
    expect(vi.mocked(fetchProductsServerFn).mock.calls.length).toBeGreaterThan(
      fetchCallsBeforeRefetch,
    );

    await expect
      .poll(getProductTitles)
      .toEqual(["Eyeshadow Palette with Mirror", "Powder Canister"]);
    await expect
      .element(page.getByRole("heading", { name: "Essence Mascara Lash Princess" }))
      .not.toBeInTheDocument();
  });
});
