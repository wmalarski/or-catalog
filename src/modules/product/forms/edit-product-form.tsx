import { useActionState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import * as v from "valibot";

import { m } from "#/integrations/paraglide/messages";

import { useOptimisticProductStore } from "#/modules/product/contexts/optimistic-product-store";

import { updateProductMutationOptions } from "../services/options";
import { updateProductSchema, type Product } from "../services/schema";
import {
  ProductForm,
  buildProductFormArgs,
  productToFormValues,
  readProductFormValues,
  type ProductFormState,
} from "./product-form";

type EditProductFormProps = {
  product: Product;
};

export function EditProductForm({ product }: EditProductFormProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const optimisticProductStore = useOptimisticProductStore();

  const updateProductMutation = useMutation(updateProductMutationOptions);

  const [state, formAction] = useActionState(
    async (_previousState: ProductFormState, formData: FormData): Promise<ProductFormState> => {
      const values = readProductFormValues(formData);
      const parsed = v.safeParse(updateProductSchema, {
        id: product.id,
        ...buildProductFormArgs(values),
      });

      if (!parsed.success) {
        return {
          error: m.products_form_validation_error(),
          values,
        };
      }

      try {
        console.log("[parsed]", parsed);
        await updateProductMutation.mutateAsync(parsed.output);
        const { id, ...fields } = parsed.output;
        optimisticProductStore.trigger.productUpdated({ id, fields });
        await queryClient.invalidateQueries({ queryKey: ["products"] });
        await navigate({ to: "/" });
        return { error: null, values };
      } catch (error) {
        console.log("[error]", error);
        return {
          error: error instanceof Error ? error.message : m.products_edit_error_title(),
          values,
        };
      }
    },
    {
      error: null,
      values: productToFormValues(product),
    },
  );

  return (
    <ProductForm
      state={state}
      formAction={formAction}
      submitLabel={m.products_edit_submit()}
      errorTitle={m.products_edit_error_title()}
    />
  );
}
