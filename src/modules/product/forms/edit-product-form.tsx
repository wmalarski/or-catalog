import { useActionState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import * as v from "valibot";

import { toast } from "#/components/ui/toast";
import { m } from "#/integrations/paraglide/messages";

import {
  isCreatedProduct,
  useOptimisticProductStore,
} from "#/modules/product/contexts/optimistic-product-store";

import { updateProductMutationOptions } from "../services/options";
import { updateProductSchema } from "../services/schema";
import {
  ProductForm,
  buildProductFormArgs,
  productToFormValues,
  readProductFormValues,
  type ProductFormSource,
  type ProductFormState,
} from "./product-form";

type EditProductFormProps = {
  product: ProductFormSource & { id: number };
};

function showUpdateSuccessToast(title: string) {
  toast.add({
    type: "success",
    title: m.products_edit_success_title(),
    description: m.products_edit_success_description({ title }),
  });
}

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

      const { id, ...fields } = parsed.output;

      if (isCreatedProduct(optimisticProductStore, id)) {
        optimisticProductStore.trigger.productUpdated({ id, fields });
        showUpdateSuccessToast(parsed.output.title ?? product.title);
        await navigate({ to: "/", search: true });
        return { error: null, values };
      }

      try {
        await updateProductMutation.mutateAsync(parsed.output);
        optimisticProductStore.trigger.productUpdated({ id, fields });
        showUpdateSuccessToast(parsed.output.title ?? product.title);
        await queryClient.invalidateQueries({ queryKey: ["products"] });
        await navigate({ to: "/", search: true });
        return { error: null, values };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : m.products_edit_error_title();
        toast.add({
          type: "error",
          title: m.products_edit_error_title(),
          description: errorMessage,
          priority: "high",
        });
        return {
          error: errorMessage,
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
