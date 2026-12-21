import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircleIcon, Loader2Icon, Trash2Icon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import { m } from "#/integrations/paraglide/messages";
import {
  isCreatedProduct,
  useOptimisticProductStore,
} from "#/modules/product/contexts/optimistic-product-store";

import { deleteProductMutationOptions } from "../services/options";
import type { Product } from "../services/schema";

type DeleteProductAlertDialogProps = {
  product: Pick<Product, "id" | "title">;
};

export function DeleteProductAlertDialog({ product }: DeleteProductAlertDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const optimisticProductStore = useOptimisticProductStore();
  const deleteProductMutation = useMutation(deleteProductMutationOptions);

  const isPending = deleteProductMutation.isPending;

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (!nextOpen) {
      deleteProductMutation.reset();
    }
  };

  const handleDelete = async () => {
    if (isCreatedProduct(optimisticProductStore, product.id)) {
      optimisticProductStore.trigger.productRemoved({ id: product.id });
      setOpen(false);
      return;
    }

    try {
      await deleteProductMutation.mutateAsync({ id: product.id });
    } catch {
      return;
    }

    optimisticProductStore.trigger.productRemoved({ id: product.id });
    setOpen(false);
    void queryClient.invalidateQueries({ queryKey: ["products"] });
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-destructive"
            aria-label={m.products_delete_trigger({ title: product.title })}
          />
        }
      >
        <Trash2Icon />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{m.products_delete_title()}</AlertDialogTitle>
          <AlertDialogDescription>
            {m.products_delete_description({ title: product.title })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {deleteProductMutation.error ? (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertTitle>{m.products_delete_error_title()}</AlertTitle>
            <AlertDescription>{deleteProductMutation.error.message}</AlertDescription>
          </Alert>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>{m.products_delete_cancel()}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={() => {
              void handleDelete();
            }}
          >
            {isPending ? <Loader2Icon className="animate-spin" /> : <Trash2Icon />}
            {isPending ? m.products_delete_deleting() : m.products_delete_confirm()}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
