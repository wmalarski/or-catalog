import { useActionState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import * as v from "valibot";

import { toast } from "#/components/ui/toast";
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
        toast.add({
          type: "success",
          title: m.products_create_success_title(),
          description: m.products_create_success_description({ title: createdProduct.title }),
        });
        await queryClient.invalidateQueries({ queryKey: ["products"] });
        await navigate({ to: "/" });
        return emptyProductFormState;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : m.products_form_error_title();
        toast.add({
          type: "error",
          title: m.products_form_error_title(),
          description: errorMessage,
          priority: "high",
        });
        return {
          error: errorMessage,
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
