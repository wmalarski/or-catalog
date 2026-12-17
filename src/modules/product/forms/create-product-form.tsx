import { useActionState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import * as v from "valibot";

import { m } from "#/integrations/paraglide/messages";

import { useOptimisticProductStore } from "#/modules/product/contexts/optimistic-product-store";

import { createProductMutationOptions } from "../services/options";
import { createProductSchema } from "../services/schema";
import {
  ProductForm,
  buildProductFormArgs,
  emptyProductFormState,
  readProductFormValues,
  type ProductFormState,
} from "./product-form";

export function CreateProductForm() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const optimisticProductStore = useOptimisticProductStore();

  const createProductMutation = useMutation(createProductMutationOptions);

  const [state, formAction] = useActionState(
    async (_previousState: ProductFormState, formData: FormData): Promise<ProductFormState> => {
      const values = readProductFormValues(formData);
      const parsed = v.safeParse(createProductSchema, buildProductFormArgs(values));

      if (!parsed.success) {
        return {
          error: m.products_form_validation_error(),
          values,
        };
      }

      try {
        const createdProduct = await createProductMutation.mutateAsync(parsed.output);
        optimisticProductStore.trigger.productCreated({
          product: { ...parsed.output, id: createdProduct.id },
        });
        await queryClient.invalidateQueries({ queryKey: ["products"] });
        await navigate({ to: "/" });
        return emptyProductFormState;
      } catch (error) {
        return {
          error: error instanceof Error ? error.message : m.products_form_error_title(),
          values,
        };
      }
    },
    emptyProductFormState,
  );

  return (
    <ProductForm
      state={state}
      formAction={formAction}
      submitLabel={m.products_form_submit()}
      errorTitle={m.products_form_error_title()}
    />
  );
}
